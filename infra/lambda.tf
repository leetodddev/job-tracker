data "aws_iam_policy_document" "lambda_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "api_lambda" {
  name               = "job-tracker-api-lambda"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

resource "aws_iam_role_policy_attachment" "api_logs" {
  role       = aws_iam_role.api_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "api_access" {
  statement {
    actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Query"]
    resources = [aws_dynamodb_table.applications.arn]
  }
  statement {
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.resumes.arn}/*"]
  }
}

resource "aws_iam_role_policy" "api_access" {
  name   = "job-tracker-api-access"
  role   = aws_iam_role.api_lambda.id
  policy = data.aws_iam_policy_document.api_access.json
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/job-tracker-api"
  retention_in_days = 7
}

resource "aws_lambda_function" "api" {
  function_name    = "job-tracker-api"
  role             = aws_iam_role.api_lambda.arn
  runtime          = "java21"
  handler          = "com.leeholmes.jobtracker.api.StreamLambdaHandler::handleRequest"
  filename         = "${path.module}/../api/target/lambda.zip"
  source_code_hash = filebase64sha256("${path.module}/../api/target/lambda.zip")
  memory_size      = 1024
  timeout          = 30

  environment {
    variables = {
      TABLE_NAME    = aws_dynamodb_table.applications.name
      RESUME_BUCKET = aws_s3_bucket.resumes.bucket
    }
  }

  depends_on = [aws_cloudwatch_log_group.api]
}

resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"
}

resource "aws_lambda_permission" "url_invoke_url" {
  statement_id           = "AllowPublicFunctionUrl"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.api.function_name
  principal              = "*"
  function_url_auth_type = "NONE"

  depends_on = [aws_lambda_function_url.api]
}

resource "aws_lambda_permission" "url_invoke_function" {
  statement_id             = "AllowInvokeViaFunctionUrl"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.api.function_name
  principal                = "*"
  invoked_via_function_url = true

  depends_on = [aws_lambda_permission.url_invoke_url]
}

output "api_url" {
  value = aws_lambda_function_url.api.function_url
}

resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"

  cors {
    allow_origins = ["http://localhost:5173"]
    allow_methods = ["*"]
    allow_headers = ["content-type"]
    max_age       = 300
  }
}
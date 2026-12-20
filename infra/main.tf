terraform {

   backend "s3" {
    bucket       = "lee-job-tracker-tfstate-342776051803"
    key          = "job-tracker/terraform.tfstate"
    region       = "us-east-2"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "us-east-2"
}

resource "aws_s3_bucket" "resumes" {
  bucket = "lee-job-tracker-resumes-342776051803"
}

resource "aws_s3_bucket_versioning" "resumes" {
  bucket = aws_s3_bucket.resumes.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_cors_configuration" "resumes" {
  bucket = aws_s3_bucket.resumes.id

  cors_rule {
    allowed_methods = ["PUT", "GET"]
    allowed_origins = ["http://localhost:5173"]
    allowed_headers = ["*"]
    max_age_seconds = 300
  }
}
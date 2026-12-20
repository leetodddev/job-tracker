package com.leeholmes.jobtracker.api;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbTable;
import software.amazon.awssdk.enhanced.dynamodb.Key;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/applications/{jobId}/resume")
public class ResumeController {

  private static final Set<String> ALLOWED_TYPES = Set.of(
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document");

  private final DynamoDbTable<JobApplication> table;
  private final S3Presigner presigner;
  private final String bucket;

  public ResumeController(DynamoDbTable<JobApplication> table, S3Presigner presigner,
      @Value("${RESUME_BUCKET:lee-job-tracker-resumes-342776051803}") String bucket) {
    this.table = table;
    this.presigner = presigner;
    this.bucket = bucket;
  }

  public record UploadRequest(String fileName, String contentType) {
  }

  private JobApplication findJob(Jwt jwt, String jobId) {
    return table.getItem(Key.builder().partitionValue(jwt.getSubject()).sortValue(jobId).build());
  }

  @PostMapping("/upload-url")
  public ResponseEntity<Map<String, String>> uploadUrl(@AuthenticationPrincipal Jwt jwt, @PathVariable String jobId,
      @RequestBody UploadRequest req) {
    JobApplication app = findJob(jwt, jobId);
    if (app == null)
      return ResponseEntity.notFound().build();
    if (!ALLOWED_TYPES.contains(req.contentType()))
      return ResponseEntity.badRequest().build();

    String safeName = req.fileName().replaceAll("[^A-Za-z0-9._-]", "_");
    String key = jwt.getSubject() + "/" + jobId + "/" + UUID.randomUUID() + "-" + safeName;

    PutObjectRequest put = PutObjectRequest.builder().bucket(bucket).key(key).contentType(req.contentType()).build();
    String url = presigner.presignPutObject(p -> p.signatureDuration(Duration.ofMinutes(5)).putObjectRequest(put))
        .url().toString();

    app.setResumeKey(key);
    app.setResumeFileName(req.fileName());
    table.putItem(app);

    return ResponseEntity.ok(Map.of("uploadUrl", url));
  }

  @GetMapping
  public ResponseEntity<Map<String, String>> downloadUrl(@AuthenticationPrincipal Jwt jwt, @PathVariable String jobId) {
    JobApplication app = findJob(jwt, jobId);
    if (app == null || app.getResumeKey() == null)
      return ResponseEntity.notFound().build();

    GetObjectRequest get = GetObjectRequest.builder().bucket(bucket).key(app.getResumeKey()).build();
    String url = presigner.presignGetObject(p -> p.signatureDuration(Duration.ofMinutes(5)).getObjectRequest(get))
        .url().toString();

    return ResponseEntity.ok(Map.of("url", url));
  }
}
package com.leeholmes.jobtracker.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbTable;
import software.amazon.awssdk.enhanced.dynamodb.Key;
import software.amazon.awssdk.enhanced.dynamodb.model.QueryConditional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

  private final DynamoDbTable<JobApplication> table;

  public ApplicationController(DynamoDbTable<JobApplication> table) {
    this.table = table;
  }

  private Key key(String userId, String jobId) {
    return Key.builder().partitionValue(userId).sortValue(jobId).build();
  }

  @PostMapping
  public ResponseEntity<JobApplication> create(@AuthenticationPrincipal Jwt jwt, @RequestBody JobApplication app) {
    String today = LocalDate.now().toString();
    app.setUserId(jwt.getSubject());
    app.setJobId(UUID.randomUUID().toString());
    if (app.getStatus() == null)
      app.setStatus("Applied");
    if (app.getDateApplied() == null)
      app.setDateApplied(today);
    app.setLastStatusUpdate(today);
    table.putItem(app);
    return ResponseEntity.status(HttpStatus.CREATED).body(app);
  }

  @GetMapping
  public List<JobApplication> list(@AuthenticationPrincipal Jwt jwt) {
    QueryConditional byUser = QueryConditional.keyEqualTo(k -> k.partitionValue(jwt.getSubject()));
    return table.query(byUser).items().stream().toList();
  }

  @GetMapping("/{jobId}")
  public ResponseEntity<JobApplication> get(@AuthenticationPrincipal Jwt jwt, @PathVariable String jobId) {
    JobApplication app = table.getItem(key(jwt.getSubject(), jobId));
    return app == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(app);
  }

  @PutMapping("/{jobId}")
  public ResponseEntity<JobApplication> update(@AuthenticationPrincipal Jwt jwt, @PathVariable String jobId,
      @RequestBody JobApplication changes) {
    JobApplication app = table.getItem(key(jwt.getSubject(), jobId));
    if (app == null)
      return ResponseEntity.notFound().build();

    if (changes.getStatus() != null && !changes.getStatus().equals(app.getStatus())) {
      app.setStatus(changes.getStatus());
      app.setLastStatusUpdate(LocalDate.now().toString());
    }
    if (changes.getCompany() != null)
      app.setCompany(changes.getCompany());
    if (changes.getTitle() != null)
      app.setTitle(changes.getTitle());
    if (changes.getLocation() != null)
      app.setLocation(changes.getLocation());
    if (changes.getPostingUrl() != null)
      app.setPostingUrl(changes.getPostingUrl());
    if (changes.getPayRange() != null)
      app.setPayRange(changes.getPayRange());
    if (changes.getDateApplied() != null)
      app.setDateApplied(changes.getDateApplied());
    if (changes.getRecruiterName() != null)
      app.setRecruiterName(changes.getRecruiterName());
    if (changes.getRecruiterEmail() != null)
      app.setRecruiterEmail(changes.getRecruiterEmail());
    if (changes.getNotes() != null)
      app.setNotes(changes.getNotes());

    table.putItem(app);
    return ResponseEntity.ok(app);
  }

  @DeleteMapping("/{jobId}")
  public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable String jobId) {
    JobApplication removed = table.deleteItem(key(jwt.getSubject(), jobId));
    return removed == null ? ResponseEntity.notFound().build() : ResponseEntity.noContent().build();
  }
}
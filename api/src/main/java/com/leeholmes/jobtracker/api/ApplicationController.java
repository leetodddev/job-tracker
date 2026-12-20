package com.leeholmes.jobtracker.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

  private static final String USER_ID = "demo-user";
  private final DynamoDbTable<JobApplication> table;

  public ApplicationController(DynamoDbTable<JobApplication> table) {
    this.table = table;
  }

  @PostMapping
  public ResponseEntity<JobApplication> create(@RequestBody JobApplication app) {
    String today = LocalDate.now().toString();
    app.setUserId(USER_ID);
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
  public List<JobApplication> list() {
    QueryConditional byUser = QueryConditional.keyEqualTo(k -> k.partitionValue(USER_ID));
    return table.query(byUser).items().stream().toList();
  }

  @GetMapping("/{jobId}")
  public ResponseEntity<JobApplication> get(@PathVariable String jobId) {
    JobApplication app = table.getItem(Key.builder().partitionValue(USER_ID).sortValue(jobId).build());
    return app == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(app);
  }
}
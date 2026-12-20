package com.leeholmes.jobtracker.api;

import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbBean;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbPartitionKey;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbSortKey;

@DynamoDbBean
public class JobApplication {
  private String userId;
  private String jobId;
  private String company;
  private String title;
  private String location;
  private String postingUrl;
  private String payRange;
  private String status;
  private String dateApplied;
  private String lastStatusUpdate;
  private String recruiterName;
  private String recruiterEmail;
  private String notes;
  private String resumeKey;
  private String resumeFileName;

  @DynamoDbPartitionKey
  public String getUserId() {
    return userId;
  }

  public void setUserId(String userId) {
    this.userId = userId;
  }

  @DynamoDbSortKey
  public String getJobId() {
    return jobId;
  }

  public void setJobId(String jobId) {
    this.jobId = jobId;
  }

  public String getCompany() {
    return company;
  }

  public void setCompany(String company) {
    this.company = company;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getLocation() {
    return location;
  }

  public void setLocation(String location) {
    this.location = location;
  }

  public String getPostingUrl() {
    return postingUrl;
  }

  public void setPostingUrl(String postingUrl) {
    this.postingUrl = postingUrl;
  }

  public String getPayRange() {
    return payRange;
  }

  public void setPayRange(String payRange) {
    this.payRange = payRange;
  }

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public String getDateApplied() {
    return dateApplied;
  }

  public void setDateApplied(String dateApplied) {
    this.dateApplied = dateApplied;
  }

  public String getLastStatusUpdate() {
    return lastStatusUpdate;
  }

  public void setLastStatusUpdate(String lastStatusUpdate) {
    this.lastStatusUpdate = lastStatusUpdate;
  }

  public String getRecruiterName() {
    return recruiterName;
  }

  public void setRecruiterName(String recruiterName) {
    this.recruiterName = recruiterName;
  }

  public String getRecruiterEmail() {
    return recruiterEmail;
  }

  public void setRecruiterEmail(String recruiterEmail) {
    this.recruiterEmail = recruiterEmail;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public String getResumeKey() {
    return resumeKey;
  }

  public void setResumeKey(String resumeKey) {
    this.resumeKey = resumeKey;
  }

  public String getResumeFileName() {
    return resumeFileName;
  }

  public void setResumeFileName(String resumeFileName) {
    this.resumeFileName = resumeFileName;
  }
}
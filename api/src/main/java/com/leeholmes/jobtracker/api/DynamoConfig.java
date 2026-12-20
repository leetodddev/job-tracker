package com.leeholmes.jobtracker.api;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbEnhancedClient;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbTable;
import software.amazon.awssdk.enhanced.dynamodb.TableSchema;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Configuration
public class DynamoConfig {

  @Bean
  public DynamoDbTable<JobApplication> applicationsTable(
      @Value("${TABLE_NAME:job-tracker-applications}") String tableName) {
    DynamoDbEnhancedClient client = DynamoDbEnhancedClient.create();
    return client.table(tableName, TableSchema.fromBean(JobApplication.class));
  }

  @Bean
  public S3Presigner s3Presigner() {
    return S3Presigner.create();
  }

}
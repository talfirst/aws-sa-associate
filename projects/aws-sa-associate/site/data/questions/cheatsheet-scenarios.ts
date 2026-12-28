import type { Question, Domain, OptionId } from '../../lib/types'

const L: OptionId[] = ['A', 'B', 'C', 'D']

// Compact builder: options listed in display order; `why` aligns with options (use '' for the correct one).
function mk(
  id: string,
  domain: Domain,
  topics: string[],
  stem: string,
  options: string[],
  correct: number,
  explanation: string,
  why: string[]
): Question {
  const distractors: Partial<Record<OptionId, string>> = {}
  options.forEach((_, i) => {
    if (i !== correct && why[i]) distractors[L[i]] = why[i]
  })
  return {
    id,
    domain,
    topics,
    type: 'single',
    stem,
    options: options.map((text, i) => ({ id: L[i], text })),
    correct: [L[correct]],
    explanation,
    distractors,
  }
}

export const cheatsheet_scenario_questions: Question[] = [
  // ───────── Domain 1: Secure ─────────
  mk('cs-d1-001', 1, ['SCP', 'Organizations'],
    'A company with 40 AWS accounts must guarantee that no one in any member account can disable CloudTrail, even an account administrator. What should a solutions architect do?',
    ['Attach an IAM deny policy to every administrator in each account', 'Attach an SCP at the organization root that denies cloudtrail:StopLogging and cloudtrail:DeleteTrail', 'Enable MFA Delete on the CloudTrail S3 bucket', 'Create an AWS Config rule that notifies the security team'],
    1,
    'SCPs set the maximum permissions for every account under them and apply to all IAM users and roles in member accounts, including administrators. A root-level SCP deny cannot be overridden by any IAM policy.',
    ['Per-account IAM policies are difficult to enforce at scale and an account admin can edit or detach them.', '', 'MFA Delete protects object versions in the bucket; it does not stop someone from stopping the trail.', 'Config only detects and notifies after the fact; it does not prevent the action.']),

  mk('cs-d1-002', 1, ['SCP', 'IAM'],
    'An SCP attached to an OU allows s3:*. A user in a member account has no IAM policy granting any S3 permissions. Can the user list S3 buckets?',
    ['Yes, because the SCP allows s3:*', 'Yes, but only in the Region where the account was created', 'No, because an SCP never grants permissions on its own; an IAM policy must also allow the action', 'No, because SCPs only apply to the root user of the account'],
    2,
    'SCPs define the maximum available permissions; they do not grant anything. Access requires both an SCP allow (not blocked) and an identity- or resource-based allow.',
    ['SCPs are guardrails, not grants.', 'SCPs are not Region-scoped by default.', '', 'SCPs apply to all IAM users and roles in member accounts, not just the root user.']),

  mk('cs-d1-003', 1, ['cross-account', 'STS', 'IAM roles'],
    'A user in Account A needs to read objects from an S3 bucket in Account B following least privilege and without creating long-term credentials. What is the best approach?',
    ['Create a role in Account B with S3 read permissions and a trust policy allowing Account A\'s user; the user assumes the role', 'Create an IAM user in Account B and share the access keys with the Account A user', 'Make the bucket public and restrict by IP address', 'Copy the data into Account A every night with a Lambda function'],
    0,
    'Cross-account access uses a role in the resource account (permissions policy) with a trust policy naming the principal from the accessing account. STS returns temporary credentials.',
    ['', 'Sharing long-term access keys violates best practice and least privilege.', 'Public buckets expose data to everyone and IP restrictions are fragile.', 'Duplicating data adds cost and lag; assuming a role is the intended pattern.']),

  mk('cs-d1-004', 1, ['federation', 'IAM Identity Center'],
    'Employees already authenticate with the company\'s Okta directory. The company wants them to sign in to multiple AWS accounts without creating IAM users for each person. Which solution fits?',
    ['Create an IAM user per employee and sync passwords nightly', 'Share one IAM user\'s credentials with each team', 'Use Amazon Cognito user pools for the employees', 'Federate the identity provider with AWS using IAM Identity Center so users assume roles with temporary credentials'],
    3,
    'Federation lets an external IdP authenticate users, who then assume IAM roles through STS. IAM Identity Center is the workforce SSO service for multi-account access.',
    ['That creates exactly the long-term IAM users the company wants to avoid.', 'Shared credentials destroy accountability and violate best practices.', 'Cognito is for application (customer) users, not workforce access to the AWS console.', '']),

  mk('cs-d1-005', 1, ['Shield', 'DDoS'],
    'A financial application needs 24/7 access to a DDoS response team and protection against scaling charges caused by a DDoS attack. Which service meets this?',
    ['AWS Shield Standard', 'AWS Shield Advanced', 'AWS WAF with rate-based rules', 'Amazon GuardDuty'],
    1,
    'Shield Advanced adds advanced detection and mitigation, 24/7 access to the Shield Response Team, and DDoS cost protection. Shield Standard is free and automatic but has none of these.',
    ['Standard provides baseline L3/L4 protection with no response team or cost protection.', '', 'WAF filters application-layer requests; it does not provide a response team or cost protection.', 'GuardDuty detects threats; it does not mitigate DDoS attacks.']),

  mk('cs-d1-006', 1, ['Secrets Manager', 'rotation'],
    'An application stores its RDS database password in a configuration file. Security requires the password be rotated automatically every 30 days with no code redeploys. What should be used?',
    ['Systems Manager Run Command on a cron schedule', 'Environment variables on the EC2 instance', 'AWS Secrets Manager with automatic rotation enabled; the app retrieves the secret at runtime', 'An encrypted S3 object updated by an administrator'],
    2,
    'Secrets Manager stores secrets encrypted and supports built-in automatic rotation (including for RDS credentials). The application fetches the current value at runtime, so no redeploy is needed.',
    ['That is manual plumbing; Secrets Manager provides rotation natively.', 'Environment variables are static and require restarts or redeploys to change.', '', 'Manual updates do not meet the automatic 30-day rotation requirement.']),

  mk('cs-d1-007', 1, ['CloudHSM', 'KMS'],
    'A compliance requirement states that the company must have exclusive control of a dedicated hardware security module that stores its encryption keys. Which service satisfies this?',
    ['AWS CloudHSM', 'AWS KMS with an AWS managed key', 'AWS Certificate Manager', 'S3 SSE-S3'],
    0,
    'CloudHSM provides dedicated single-tenant HSMs where the customer controls the keys. KMS is multi-tenant managed key storage.',
    ['', 'AWS managed KMS keys are controlled by AWS, not exclusively by you.', 'ACM manages TLS certificates, not an HSM.', 'SSE-S3 keys are fully managed by AWS.']),

  mk('cs-d1-008', 1, ['Artifact', 'compliance'],
    'An auditor asks for AWS\'s SOC 2 and PCI DSS compliance reports. Where can the company download these on demand?',
    ['AWS Config', 'AWS Audit Manager', 'AWS CloudTrail', 'AWS Artifact'],
    3,
    'AWS Artifact is the self-service portal for AWS compliance reports and agreements. Audit Manager collects evidence about YOUR usage; Config tracks YOUR resource configuration.',
    ['Config records your resource configurations and compliance rules, not AWS\'s own reports.', 'Audit Manager gathers evidence for your own audits; it does not host AWS\'s attestation reports.', 'CloudTrail logs API activity in your account.', '']),

  mk('cs-d1-009', 1, ['Audit Manager', 'compliance'],
    'A company must continuously collect evidence of its AWS usage mapped to a compliance framework to simplify audit preparation. Which service is designed for this?',
    ['AWS Artifact', 'AWS Audit Manager', 'Amazon Inspector', 'AWS Trusted Advisor'],
    1,
    'Audit Manager automates evidence collection and maps it to prebuilt frameworks to simplify audits.',
    ['Artifact provides AWS\'s own reports, not evidence about your workloads.', '', 'Inspector scans for vulnerabilities.', 'Trusted Advisor gives best-practice recommendations, not audit evidence.']),

  mk('cs-d1-010', 1, ['Client VPN', 'VPN'],
    'Remote employees working from home need individual, secure access to resources in a VPC from their laptops. Which service should be used?',
    ['AWS Site-to-Site VPN', 'AWS Direct Connect', 'AWS Client VPN', 'VPC peering'],
    2,
    'Client VPN is the managed client-based VPN for individual users. Site-to-Site VPN connects whole networks.',
    ['Site-to-Site VPN joins an on-premises network to a VPC; it is not for individual laptops.', 'Direct Connect is a dedicated network circuit for sites, not individual users.', '', 'Peering connects VPCs, not users.']),

  mk('cs-d1-011', 1, ['VPC', 'security groups', 'segmentation'],
    'A three-tier application has web servers in a public subnet and a database in a private subnet. How should the database security group be configured?',
    ['Allow the database port from the web tier security group only', 'Allow all traffic from 0.0.0.0/0 on the database port', 'Allow the database port from the entire VPC CIDR and the internet', 'Remove the security group; use a NACL deny rule instead'],
    0,
    'Referencing the web tier security group as the source gives least-privilege access and keeps working as instances scale. The private subnet adds a second layer of segmentation.',
    ['', 'Opening the database to the world defeats the private-subnet design.', 'The internet should never be allowed to reach the database.', 'Every ENI has a security group; it cannot be removed, and NACLs alone are coarser and stateless.']),

  mk('cs-d1-012', 1, ['ACM', 'TLS'],
    'A company wants free TLS certificates for its Application Load Balancer that renew automatically. What should it use?',
    ['Buy a certificate from a third-party CA and upload it to IAM', 'Generate a self-signed certificate on the instances', 'Use KMS to encrypt traffic between clients and the ALB', 'Request a public certificate from AWS Certificate Manager and attach it to the ALB'],
    3,
    'ACM provisions public certificates at no cost for integrated services such as ELB, CloudFront, and API Gateway, and renews them automatically.',
    ['That requires manual renewal and incurs cost.', 'Self-signed certificates trigger browser warnings and need manual management.', 'KMS manages encryption keys; it does not terminate TLS for clients.', '']),

  // ───────── Domain 2: Resilient ─────────
  mk('cs-d2-001', 2, ['SQS', 'decoupling'],
    'An order-processing website sometimes receives traffic spikes that overwhelm the backend, causing lost orders. Which change best decouples the tiers and prevents lost orders?',
    ['Increase the instance size of the backend servers', 'Place an SQS queue between the web tier and the backend; backend workers poll the queue', 'Add a second Availability Zone to the backend', 'Use an Elastic IP on the backend servers'],
    1,
    'A queue buffers bursts and holds messages until workers are available, so a slow or unavailable backend does not lose orders.',
    ['Vertical scaling has limits and still drops requests when the backend is overwhelmed or down.', '', 'More AZs improve availability but do not buffer bursts.', 'An Elastic IP provides a static address, not buffering.']),

  mk('cs-d2-002', 2, ['SNS', 'SQS', 'fan-out'],
    'When an image is uploaded, three independent services (thumbnailing, virus scanning, metadata extraction) must each process it, and each must retry on failure independently. What is the best design?',
    ['One SQS queue read by all three services', 'Three Lambda functions polling the S3 bucket every minute', 'Publish the S3 event to an SNS topic with three SQS queue subscriptions, one per service', 'Send the event to a single EC2 instance that calls the three services in sequence'],
    2,
    'SNS to multiple SQS queues (fan-out) delivers a copy of every message to each consumer and each queue provides its own durability and retries. A single SQS queue gives each message to only one consumer.',
    ['Each message in a single queue is processed by only one consumer.', 'Polling is inefficient and has no durability or retry handling.', '', 'A single instance is a bottleneck and single point of failure and couples the steps.']),

  mk('cs-d2-003', 2, ['Step Functions', 'workflow'],
    'A claims process involves several Lambda functions with conditional branches, retries on failure, and a manual approval step that can take days. Which service should orchestrate this?',
    ['AWS Step Functions Standard workflows', 'Amazon SQS with a visibility timeout of 12 hours', 'Amazon EventBridge Scheduler', 'AWS Step Functions Express workflows'],
    0,
    'Step Functions orchestrates multi-step workflows with built-in retry and error handling. Standard workflows can run for up to a year and support human approval patterns; Express workflows max out at 5 minutes.',
    ['', 'SQS is not a workflow engine, and 12 hours is also too short.', 'Scheduler only triggers things on a schedule.', 'Express workflows are limited to 5 minutes.']),

  mk('cs-d2-004', 2, ['CloudFormation', 'IaC'],
    'A team must recreate identical test, staging, and production environments quickly and repeatably, with the definitions kept in version control. Which approach is best?',
    ['Document the console steps in a wiki and have engineers follow them', 'Write a custom shell script using the CLI with no state tracking', 'Create the first environment manually and copy AMIs for the others', 'Define the infrastructure in AWS CloudFormation templates and deploy a stack per environment'],
    3,
    'Infrastructure as code gives repeatable, versioned, reviewable environments. CloudFormation (or CDK, which synthesizes to CloudFormation) manages the lifecycle of the stack.',
    ['Manual steps cause drift and human error.', 'Ad hoc scripts lack declarative state, rollback, and drift detection.', 'AMIs copy instances only, not the networking, databases, and other resources.', '']),

  mk('cs-d2-005', 2, ['stateless', 'ElastiCache', 'Auto Scaling'],
    'A web application stores user session data in memory on each EC2 instance. After adding Auto Scaling behind an ALB, users are randomly logged out. What is the best fix?',
    ['Enable a larger instance type', 'Store session state in a shared store such as ElastiCache or DynamoDB so the web tier is stateless', 'Disable Auto Scaling scale-in', 'Move all instances to a single Availability Zone'],
    1,
    'Horizontal scaling requires stateless instances. Externalizing sessions to ElastiCache or DynamoDB lets any instance serve any request. (Sticky sessions are a weaker workaround that still loses sessions when instances terminate.)',
    ['Instance size does not change where session data lives.', '', 'This only delays the problem and wastes capacity.', 'That reduces availability and does not fix session loss.']),

  mk('cs-d2-006', 2, ['CodeDeploy', 'automation'],
    'A company wants to automate rolling application deployments to a fleet of EC2 instances with automatic rollback on failure. Which service should be used?',
    ['AWS Config', 'AWS Backup', 'AWS CodeDeploy', 'AWS Trusted Advisor'],
    2,
    'CodeDeploy automates application deployments to EC2, on-premises servers, Lambda, and ECS, with rolling or blue/green strategies and rollback.',
    ['Config tracks configuration compliance.', 'Backup protects data, not deployments.', '', 'Trusted Advisor gives recommendations only.']),

  // ───────── Domain 3: High-performing ─────────
  mk('cs-d3-001', 3, ['Athena', 'S3'],
    'An analyst needs to run ad hoc SQL queries on log files stored in S3 without provisioning any infrastructure. What should the architect recommend?',
    ['Amazon Athena', 'Amazon EMR', 'Amazon RDS for MySQL', 'Amazon Redshift with a provisioned cluster'],
    0,
    'Athena is a serverless interactive query service that runs SQL directly on S3 data and charges per data scanned.',
    ['', 'EMR requires cluster provisioning and is overkill for ad hoc SQL.', 'RDS would require loading the data and managing a database.', 'A provisioned Redshift cluster is infrastructure to manage and load into.']),

  mk('cs-d3-002', 3, ['Athena', 'Parquet', 'cost'],
    'Athena queries over very large CSV files in S3 are slow and expensive. Which change would most improve both query speed and cost?',
    ['Compress the CSV files with a different filename extension', 'Move the files to S3 Glacier Flexible Retrieval', 'Convert the data to columnar Parquet format', 'Increase the S3 bucket\'s request rate limit'],
    2,
    'Parquet is columnar and compressed, so queries read only the needed columns and scan far fewer bytes, improving speed and reducing per-scan cost. Glue or EMR can perform the conversion.',
    ['Renaming the extension changes nothing about how much data is scanned.', 'Glacier objects cannot be queried directly by Athena without a restore.', '', 'The query cost is driven by bytes scanned, not request limits.']),

  mk('cs-d3-003', 3, ['Lake Formation', 'data lake'],
    'A company is building a data lake on S3 and needs centralized, fine-grained access control (down to table and column) plus simplified setup. Which service helps?',
    ['Amazon Macie', 'AWS Glue DataBrew', 'Amazon Kinesis Data Firehose', 'AWS Lake Formation'],
    3,
    'Lake Formation simplifies building and securing data lakes and provides centralized, fine-grained permissions on catalog databases, tables, and columns.',
    ['Macie discovers sensitive data in S3; it does not provide lake-wide access control.', 'DataBrew is for visual data preparation.', 'Firehose loads streaming data; it does not manage access.', '']),

  mk('cs-d3-004', 3, ['Glue', 'ETL', 'crawler'],
    'A team wants to automatically discover the schema of new files landing in S3, catalog them, and run serverless ETL jobs. Which service fits?',
    ['Amazon EMR on EC2', 'AWS Glue with crawlers and ETL jobs', 'Amazon QuickSight', 'AWS DataSync'],
    1,
    'Glue crawlers infer schemas and populate the Data Catalog, and Glue ETL jobs run serverlessly (Spark).',
    ['EMR needs cluster management and does not auto-discover schemas the way Glue crawlers do.', '', 'QuickSight is for visualization.', 'DataSync moves data; it does not transform or catalog it.']),

  mk('cs-d3-005', 3, ['EMR', 'big data'],
    'A company needs to run large-scale Apache Spark and Hive jobs over petabytes of data, with control over cluster configuration and the option to use Spot Instances. Which service is best?',
    ['AWS Lambda', 'AWS Glue DataBrew', 'Amazon EMR', 'Amazon Athena'],
    2,
    'EMR runs Hadoop, Spark, Hive, and Presto on managed clusters with configurable instance types and Spot support. Lambda is limited to 15 minutes per invocation.',
    ['Lambda has a 15-minute limit and is suited to small, event-driven work.', 'DataBrew is a visual data-prep tool.', '', 'Athena is serverless SQL; it does not give you cluster-level control or Spark.']),

  mk('cs-d3-006', 3, ['Transfer Family', 'SFTP'],
    'Business partners must upload files over SFTP into an S3 bucket. The company does not want to manage any SFTP servers. What should be used?',
    ['AWS Transfer Family', 'AWS DataSync', 'An EC2 instance running an SFTP daemon', 'AWS Snowball Edge'],
    0,
    'Transfer Family provides fully managed SFTP, FTPS, and FTP endpoints backed by S3 (or EFS).',
    ['', 'DataSync is for bulk online transfers between storage systems, not partner SFTP endpoints.', 'That is a server you must patch and scale.', 'Snowball is an offline bulk transfer device.']),

  mk('cs-d3-007', 3, ['MSK', 'Kafka'],
    'A company runs Apache Kafka on premises and wants to migrate to AWS with minimal application changes and without managing brokers. Which service is the best fit?',
    ['Amazon Kinesis Data Firehose', 'Amazon SQS FIFO', 'Amazon SNS', 'Amazon Managed Streaming for Apache Kafka (MSK)'],
    3,
    'MSK is a fully managed service for Apache Kafka that is compatible with existing Kafka clients and tooling.',
    ['Firehose is a delivery service with a different API; applications would need rewriting.', 'SQS is a queue with a different API and semantics.', 'SNS is pub/sub notifications, not a Kafka-compatible log.', '']),

  mk('cs-d3-008', 3, ['S3 Transfer Acceleration'],
    'Users around the world upload large files to a single S3 bucket in us-east-1, and uploads from distant regions are slow. What is the simplest way to speed them up?',
    ['Create a Direct Connect connection for each user', 'Enable S3 Transfer Acceleration on the bucket', 'Switch the bucket to S3 One Zone-IA', 'Place a NAT gateway in front of the bucket'],
    1,
    'Transfer Acceleration routes uploads to the nearest CloudFront edge location and then over the AWS backbone to the bucket.',
    ['Direct Connect is for corporate sites, not global individual users.', '', 'Storage class affects cost and durability, not upload speed.', 'A NAT gateway is for outbound internet access from private subnets.']),

  mk('cs-d3-009', 3, ['QuickSight', 'BI'],
    'Business users need interactive dashboards built from data in Athena and Redshift without managing servers. Which service should be used?',
    ['Amazon QuickSight', 'Amazon CloudWatch Logs Insights', 'AWS X-Ray', 'Amazon OpenSearch Service only'],
    0,
    'QuickSight is the serverless business-intelligence service for interactive dashboards across many data sources.',
    ['', 'Logs Insights queries log data for operations, not business dashboards.', 'X-Ray traces application requests.', 'OpenSearch is a search/analytics engine, not a BI dashboard tool for business users.']),

  // ───────── Domain 4: Cost ─────────
  mk('cs-d4-001', 4, ['EC2', 'hibernation'],
    'A data scientist runs a long in-memory computation on an EC2 instance and wants to pause it overnight, resume exactly where it left off, and pay only for storage while paused. What should be used?',
    ['Terminate the instance and relaunch from an AMI', 'Create a Spot request with a maximum price', 'Stop the instance normally', 'EC2 hibernation, which saves RAM contents to the encrypted EBS root volume'],
    3,
    'Hibernation preserves in-memory state on EBS so the instance resumes with processes intact; while hibernated you pay for EBS and Elastic IP but not for compute.',
    ['Termination loses the in-memory state.', 'Spot can be interrupted and does not preserve RAM by design.', 'A normal stop discards RAM; the process restarts from scratch.', '']),

  mk('cs-d4-002', 4, ['AWS Backup', 'cost'],
    'A company needs centralized, policy-based backups of EC2, RDS, DynamoDB, and EFS, with automatic transition of older backups to cold storage to save cost. What should be used?',
    ['Individual cron jobs on each service', 'Manual snapshots taken by administrators', 'Amazon S3 Transfer Acceleration', 'AWS Backup with backup plans and lifecycle rules'],
    3,
    'AWS Backup centralizes scheduling, retention, and lifecycle (transition to cold storage and expiry) across many services.',
    ['Cron jobs are fragmented and hard to audit.', 'Manual snapshots are error-prone and not policy-driven.', 'Transfer Acceleration speeds uploads to S3; it does not back up services.', '']),

  mk('cs-d4-003', 4, ['Elastic IP', 'cost'],
    'A cost review finds several Elastic IP addresses that are allocated but not associated with any running instance. What should the architect do to stop unnecessary charges?',
    ['Associate each one with a NAT gateway', 'Release the unused Elastic IP addresses', 'Convert them to IPv6 addresses', 'Move them to another Region'],
    1,
    'Idle Elastic IPs incur hourly charges, so release any that are not needed.',
    ['That adds cost and complexity without a purpose.', '', 'IPv6 conversion is unrelated to the charge on an allocated Elastic IP.', 'Elastic IPs are Region-scoped and cannot be moved.']),

  mk('cs-d4-004', 4, ['Athena', 'cost', 'Parquet'],
    'Athena costs are rising because analysts repeatedly query only three columns from wide CSV tables. Which action most reduces cost?',
    ['Partition the data and convert it to compressed columnar Parquet', 'Increase the Athena query timeout', 'Enable S3 Cross-Region Replication', 'Run each query from a larger EC2 instance'],
    0,
    'Athena bills per byte scanned. Columnar formats let the engine read only the requested columns, and partitioning prunes data further.',
    ['', 'Timeouts do not change bytes scanned.', 'Replication adds storage cost and does not reduce scanning.', 'Athena is serverless; client instance size does not affect scan charges.']),
]

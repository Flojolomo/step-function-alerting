# AWS Step Functions Alerting with CDK

A demonstration project showing how to implement comprehensive monitoring and alerting for AWS Step Functions using AWS CDK and TypeScript.

## Purpose

This project demonstrates best practices for monitoring AWS Step Functions workflows by implementing a dual-layer alerting strategy:

1. **CloudWatch Alarms** - Metric-based monitoring that triggers on execution failures
2. **EventBridge Rules** - Event-driven monitoring that captures detailed execution status changes

## Use Case

Organizations running critical workflows in AWS Step Functions need robust alerting mechanisms to quickly identify and respond to failures. This project provides a deployment-ready template that:

- Monitors Step Function execution failures in real-time
- Sends detailed notifications via SNS/Email when issues occur
- Captures execution metadata (ARN, status, timestamps, errors) for troubleshooting
- Demonstrates two complementary alerting approaches suitable for different scenarios

## Architecture

The stack deploys:

### Step Function

- **Data Processing Workflow** - A workflow with error handling that invokes a Lambda function, demonstrates random failures (50% error rate) for testing alerts

### Monitoring & Alerting

- **CloudWatch Alarm** - Monitors the `ExecutionsFailed` metric with 5-minute evaluation periods
- **EventBridge Rule** - Captures FAILED, TIMED_OUT, and ABORTED execution events
- **SNS Topic** - Distributes alerts via email subscription

### Logging

- CloudWatch Log Group with 1-week retention
- Full execution data logging for debugging

## When to Use Each Alerting Method

### CloudWatch Alarms

- **Best for**: Aggregate failure rate monitoring
- **Use when**: You need to alert on multiple failures within a time window
- **Advantages**: Simple threshold-based alerting, good for trend detection
- **Disadvantage**: Possible delay of the notification

### EventBridge Rules

- **Best for**: Individual execution monitoring with detailed context
- **Use when**: You need immediate notification with full execution details
- **Advantages**: Real-time events, rich metadata, supports complex event patterns

## Deployment

### Prerequisites

- AWS CLI configured with appropriate credentials
- Node.js 18+ and npm/yarn installed
- AWS CDK CLI installed (`npm install -g aws-cdk`)

### Setup

1. Install dependencies:

```bash
npm install
```

2. Update the email address in [lib/step-function-alerting-stack.ts:23](lib/step-function-alerting-stack.ts#L23):

```typescript
new subscriptions.EmailSubscription("your-email@example.com");
```

3. Bootstrap CDK (first time only):

```bash
npx cdk bootstrap
```

4. Deploy the stack:

```bash
npx cdk deploy
```

5. Confirm the SNS subscription email you receive

### Testing the Alerts

Trigger the Data Processing Workflow to test alerting (it has a 50% random failure rate):

```bash
aws stepfunctions start-execution \
  --state-machine-arn <DataProcessingWorkflowArn> \
  --input '{"test": "data"}'
```

Run multiple executions to trigger failures and observe:

- Email notifications from CloudWatch Alarms (when threshold is breached)
- Detailed email notifications from EventBridge (for each failure)

## Project Structure

```
├── bin/
│   └── step-function-alerting.ts         # CDK app entry point
├── lib/
│   ├── step-function-alerting-stack.ts   # Main stack orchestration
│   ├── step-function.ts                  # Step Function construct
│   ├── cloudwatch-alarm.ts               # CloudWatch alarm construct
│   └── event-bridge-failure-rule.ts      # EventBridge rule construct
├── cdk.json                              # CDK configuration
└── package.json                          # Dependencies
```

## Useful Commands

- `npm run build` - Compile TypeScript to JavaScript
- `npm run watch` - Watch for changes and compile
- `npm run test` - Run Jest unit tests
- `npx cdk deploy` - Deploy stack to AWS
- `npx cdk diff` - Compare deployed stack with current state
- `npx cdk synth` - Emit synthesized CloudFormation template
- `npx cdk destroy` - Remove all resources from AWS

## Cleanup

To avoid ongoing AWS charges, destroy the stack when done:

```bash
npx cdk destroy
```

## Learn More

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)
- [AWS Step Functions](https://docs.aws.amazon.com/step-functions/)
- [CloudWatch Alarms](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html)
- [EventBridge Rules](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rules.html)

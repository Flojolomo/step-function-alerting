import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as subscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import { StepFunction } from "./step-function";
import { CloudWatchAlarm } from "./cloudwatch-alarm";
import { EventBridgeFailureRule } from "./event-bridge-failure-rule";

export class StepFunctionAlertingStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const dataProcessingStateMachine = new StepFunction(this, "StepFunction")
      .stateMachine;

    // SNS Topic for alerts
    const alertTopic = new sns.Topic(this, "StepFunctionAlertTopic", {
      displayName: "Step Function Alerts",
      topicName: "step-function-alerts",
    });

    // Add email subscription (replace with your email)
    alertTopic.addSubscription(
      new subscriptions.EmailSubscription("your-email@example.com")
    );

    new CloudWatchAlarm(this, "CloudWatchAlarm", {
      alertTopic: alertTopic,
      stateMachine: dataProcessingStateMachine,
    });

    new EventBridgeFailureRule(this, "EventBridgeFailureRule", {
      alertTopic: alertTopic,
      stateMachine: dataProcessingStateMachine,
    });

    new cdk.CfnOutput(this, "DataProcessingWorkflowArn", {
      value: dataProcessingStateMachine.stateMachineArn,
      description: "ARN of the data processing workflow state machine",
    });

    new cdk.CfnOutput(this, "AlertTopicArn", {
      value: alertTopic.topicArn,
      description: "ARN of the SNS topic for Step Function alerts",
    });
  }
}

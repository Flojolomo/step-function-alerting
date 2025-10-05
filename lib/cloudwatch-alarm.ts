import { Construct } from "constructs";
import * as cdk from "aws-cdk-lib";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cloudwatch_actions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as snf from "aws-cdk-lib/aws-stepfunctions";
import * as sns from "aws-cdk-lib/aws-sns";

interface CloudWatchAlarmProps {
  /** Topic to send alerts to */
  alertTopic: sns.ITopic;
  /** State Machine to be monitored */
  stateMachine: snf.IStateMachine;
}

export class CloudWatchAlarm extends Construct {
  constructor(scope: Construct, id: string, props: CloudWatchAlarmProps) {
    super(scope, id);

    // CloudWatch Alarms for Data Processing Workflow
    const dataProcessingFailedAlarm = new cloudwatch.Alarm(
      this,
      "DataProcessingFailedAlarm",
      {
        alarmName: "data-processing-workflow-executions-failed",
        alarmDescription: "Alert when data processing workflow executions fail",
        metric: props.stateMachine.metricFailed({
          period: cdk.Duration.minutes(5),
          statistic: cloudwatch.Stats.SUM,
        }),
        threshold: 1,
        evaluationPeriods: 1,
        comparisonOperator:
          cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      }
    );

    dataProcessingFailedAlarm.addAlarmAction(
      new cloudwatch_actions.SnsAction(props.alertTopic)
    );
  }
}

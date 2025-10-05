import { Construct } from "constructs";
import * as events from "aws-cdk-lib/aws-events";
import * as targets from "aws-cdk-lib/aws-events-targets";
import * as sns from "aws-cdk-lib/aws-sns";
import * as sfn from "aws-cdk-lib/aws-stepfunctions";

interface EventBridgeFailureRuleProps {
  /** Topic to send alerts to */
  alertTopic: sns.ITopic;
  /** State Machine to be monitored */
  stateMachine: sfn.IStateMachine;
}

export class EventBridgeFailureRule extends Construct {
  constructor(
    scope: Construct,
    id: string,
    props: EventBridgeFailureRuleProps
  ) {
    super(scope, id);

    // Rule for Data Processing Workflow failures
    const dataProcessingFailureRule = new events.Rule(
      this,
      "DataProcessingFailureRule",
      {
        ruleName: "data-processing-workflow-failure-events",
        description:
          "Capture failed executions of data processing workflow via EventBridge",
        eventPattern: {
          source: ["aws.states"],
          detailType: ["Step Functions Execution Status Change"],
          detail: {
            status: ["FAILED", "TIMED_OUT", "ABORTED"],
            stateMachineArn: [props.stateMachine.stateMachineArn],
          },
        },
      }
    );

    dataProcessingFailureRule.addTarget(
      new targets.SnsTopic(props.alertTopic, {
        message: events.RuleTargetInput.fromMultilineText(
          `Step Function Execution Failed!

State Machine: ${events.EventField.fromPath("$.detail.stateMachineArn")}
Execution: ${events.EventField.fromPath("$.detail.name")}
Status: ${events.EventField.fromPath("$.detail.status")}
Start Time: ${events.EventField.fromPath("$.detail.startDate")}
Stop Time: ${events.EventField.fromPath("$.detail.stopDate")}
Error: ${events.EventField.fromPath("$.detail.error")}
Cause: ${events.EventField.fromPath("$.detail.cause")}`
        ),
      })
    );
  }
}

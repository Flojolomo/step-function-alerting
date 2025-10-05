import { Construct } from "constructs";
import * as cdk from "aws-cdk-lib";
import * as sfn from "aws-cdk-lib/aws-stepfunctions";
import * as tasks from "aws-cdk-lib/aws-stepfunctions-tasks";
import * as logs from "aws-cdk-lib/aws-logs";
import * as lambda from "aws-cdk-lib/aws-lambda";

export class StepFunction extends Construct {
  public readonly stateMachine: sfn.StateMachine;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    const processingLambda = new lambda.Function(this, "ProcessingFunction", {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "index.handler",
      code: lambda.Code.fromInline(`
            exports.handler = async (event) => {
              console.log('Processing data:', JSON.stringify(event));
              // Simulate some processing
              const random = Math.random();
              if (random < 0.5) {
                throw new Error('Random processing error');
              }
              return { processed: true, result: random };
            };
          `),
    });

    const logGroup = new logs.LogGroup(this, "DataProcessingLogGroup", {
      logGroupName: "/aws/stepfunctions/data-processing-workflow",
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const processData = new tasks.LambdaInvoke(this, "ProcessData", {
      lambdaFunction: processingLambda,
      outputPath: "$.Payload",
    });

    const handleError = new sfn.Pass(this, "HandleError", {
      result: sfn.Result.fromObject({ error: "Processing failed" }),
    });

    const processingFailed = new sfn.Fail(this, "ProcessingFailed", {
      cause: "Data processing failed",
      error: "ProcessingError",
    });

    const dataProcessingWorkflowSucceed = new sfn.Succeed(
      this,
      "DataProcessingWorkflowSucceeded"
    );
    const checkResult = new sfn.Choice(this, "CheckProcessingResult")
      .when(
        sfn.Condition.booleanEquals("$.processed", true),
        dataProcessingWorkflowSucceed
      )
      .otherwise(processingFailed);

    processData.addCatch(handleError, {
      errors: ["States.ALL"],
      resultPath: "$.errorInfo",
    });

    handleError.next(processingFailed);
    processData.next(checkResult);

    this.stateMachine = new sfn.StateMachine(this, "DataProcessingWorkflow", {
      stateMachineName: "data-processing-workflow",
      definitionBody: sfn.DefinitionBody.fromChainable(processData),
      tracingEnabled: true,
      logs: {
        destination: logGroup,
        level: sfn.LogLevel.ALL,
        includeExecutionData: true,
      },
    });
  }
}

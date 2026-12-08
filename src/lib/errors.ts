export function describeWorkflowError(message: string): string {
  if (
    /content_revisions|content_audit_log|Could not find the function|schema cache|does not exist/i.test(
      message,
    )
  ) {
    return 'The review workflow is not installed on this database yet. Run supabase/migrations/20261208010000_content_workflow.sql in the Supabase SQL editor, then reload this page.';
  }
  return message;
}

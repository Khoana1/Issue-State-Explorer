import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getIssueDetails', async (req) => {
  const issueKey = req.context?.extension?.issue?.key;

  console.log(
    JSON.stringify({
      level: 'info',
      message: 'Fetching issue details',
      issueKey: issueKey ?? 'unknown',
    })
  );

  if (!issueKey) {
    console.log(
      JSON.stringify({
        level: 'warn',
        message: 'Issue key is missing in context',
        issueKey: 'unknown',
      })
    );
    return null;
  }

  const res = await api
    .asApp()
    .requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,status,priority,assignee,comment,created`
    );

  if (!res.ok) {
    const errorBody = await res.text();
    console.log(
      JSON.stringify({
        level: 'error',
        message: 'Failed to fetch issue details',
        issueKey,
      })
    );
    throw new Error(
      `Could not fetch issue ${issueKey}: ${res.status} ${res.statusText}. ${errorBody}`
    );
  }

  const data = await res.json();
  const fields = data.fields ?? {};
  return {
    key: data.key,
    summary: fields.summary ?? 'No summary',
    status: fields.status?.name ?? 'Unknown',
    priority: fields.priority?.name ?? 'Unknown',
    assignee: fields.assignee?.displayName ?? 'Unassigned',
    commentCount: fields.comment?.total ?? 0,
    created: fields.created ?? null,
  };
});

export const handler = resolver.getDefinitions();

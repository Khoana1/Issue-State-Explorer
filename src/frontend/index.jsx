import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  Lozenge,
  SectionMessage,
  Spinner,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchIssueDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await invoke('getIssueDetails');
      setData(result);
    } catch (err) {
      setError(err.message || 'Something went wrong while fetching issue details.');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIssueDetails();
  }, []);

  if (isLoading) {
    return <Spinner label="Loading issue details..." />;
  }

  if (error) {
    return (
      <>
        <SectionMessage appearance="error" title="Could not load issue details">
          <Text>{error}</Text>
        </SectionMessage>
        <Button onClick={fetchIssueDetails}>Refresh</Button>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <SectionMessage appearance="warning" title="No issue data found">
          <Text>Issue details are currently unavailable.</Text>
        </SectionMessage>
        <Button onClick={fetchIssueDetails}>Refresh</Button>
      </>
    );
  }

  return (
    <>
      <Text>Summary: {data.summary}</Text>
      <Text>Status:</Text>
      <Lozenge>{data.status}</Lozenge>
      <Text>Priority:</Text>
      <Badge>{data.priority}</Badge>
      <Text>Assignee: {data.assignee}</Text>
      <Text>Comments: {data.commentCount}</Text>
      <Text>
        Created:{' '}
        {data.created ? new Date(data.created).toLocaleString() : 'Unknown creation date'}
      </Text>
      <Button onClick={fetchIssueDetails}>Refresh</Button>
    </>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

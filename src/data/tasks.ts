import { Task } from '../types';

export const tasks: Task[] = [
  {
    id: '1',
    title: 'Build Login Screen',
    description: 'Create a login UI with email and password fields.',
    deadline: '2026-12-25',
    status: 'Pending',
    mentor: 'Arun Kumar',
  },
  {
    id: '2',
    title: 'API Integration',
    description: 'Connect the app to the REST API and show the data.',
    deadline: '2026-12-28',
    status: 'Submitted',
    mentor: 'Arun Kumar',
    submissionLink: 'https://github.com/demo/api-integration',
    submissionNote: 'Completed the API calls with loading and error states.',
  },
  {
    id: '3',
    title: 'Prepare Project Report',
    description: 'Write the report with screenshots and architecture.',
    deadline: '2026-12-30',
    status: 'Pending',
    mentor: 'Arun Kumar',
  },
  {
    id: '4',
    title: 'Setup GitHub Repo',
    description: 'Create the repo and push the initial code.',
    deadline: '2026-12-20',
    status: 'Done',
    mentor: 'Arun Kumar',
  },
];
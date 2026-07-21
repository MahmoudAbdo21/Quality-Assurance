export type Course = {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
};

export type Registration = {
  id: string;
  courseId: string;
  courseTitle: string;
  fullName: string;
  age: number;
  address: string;
  university: string;
  college: string;
  degree: string;
  specialty: string;
  createdAt: string;
};

export type ForumTopic = {
  id: string;
  author: string;
  title: string;
  content: string;
  replyCount: number;
  likeCount: number;
  createdAt: string;
};

export type ContactMessage = {
  id: string;
  fullName: string;
  email: string;
  message: string;
  createdAt: string;
};

export type AdminStats = {
  courses: number;
  registrations: number;
  topics: number;
  messages: number;
};

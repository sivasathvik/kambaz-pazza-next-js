import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const ENROLLMENTS_API = `${HTTP_SERVER}/api/enrollments`;

// loads every enrollment for the client cache (Session and Dashboard);
// enrollIntoCourse / unenrollFromCourse live in courses/client.ts (6.4.3.4)
export const fetchAllEnrollments = async () => {
  const { data } = await axios.get(ENROLLMENTS_API);
  return data;
};

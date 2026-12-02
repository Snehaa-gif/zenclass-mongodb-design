// =========================================================
// Zen Class Programme - database design + sample data
// Run with:  mongosh seed.js
// Creates the "zenclass" database with 7 collections:
//   mentors, users, topics, tasks, attendance, codekata, company_drives
// =========================================================

db = db.getSiblingDB("zenclass");
db.dropDatabase(); // start fresh every time the script is run

// ---------------------------------------------------------
// 1. mentors
//    { _id, name, email, expertise }
// ---------------------------------------------------------
db.mentors.insertMany([
  { _id: 1, name: "Arun Kumar", email: "arun@example.com", expertise: "MERN Stack" },
  { _id: 2, name: "Priya Sharma", email: "priya@example.com", expertise: "Frontend" },
  { _id: 3, name: "Rahul Verma", email: "rahul@example.com", expertise: "Backend" },
]);

// ---------------------------------------------------------
// 2. users (students)
//    { _id, name, email, batch, mentor_id }
//    mentor_id links each student to a document in "mentors"
//    Mentor 1 gets 17 students, mentor 2 gets 5, mentor 3 gets 3
// ---------------------------------------------------------
const studentNames = [
  "Aditi", "Bharath", "Charan", "Deepa", "Elango", "Farhan", "Gayathri", "Harish",
  "Indu", "Jagan", "Kavya", "Lokesh", "Meena", "Naveen", "Oviya", "Pranav",
  "Queenie", "Ravi", "Sandhya", "Tarun", "Uma", "Vikram", "Wasim", "Yamini", "Zara",
];

const users = studentNames.map((name, i) => ({
  _id: i + 1,
  name: name,
  email: `${name.toLowerCase()}@example.com`,
  batch: "B32WE",
  mentor_id: i < 17 ? 1 : i < 22 ? 2 : 3,
}));
db.users.insertMany(users);

// ---------------------------------------------------------
// 3. topics (class sessions)
//    { _id, topic_name, date, batch }
// ---------------------------------------------------------
db.topics.insertMany([
  { _id: 1, topic_name: "HTML Basics", date: ISODate("2020-09-28"), batch: "B32WE" },
  { _id: 2, topic_name: "JavaScript Functions", date: ISODate("2020-10-05"), batch: "B32WE" },
  { _id: 3, topic_name: "DOM Manipulation", date: ISODate("2020-10-12"), batch: "B32WE" },
  { _id: 4, topic_name: "React Introduction", date: ISODate("2020-10-19"), batch: "B32WE" },
  { _id: 5, topic_name: "MongoDB Basics", date: ISODate("2020-10-26"), batch: "B32WE" },
  { _id: 6, topic_name: "Node.js & Express", date: ISODate("2020-11-02"), batch: "B32WE" },
]);

// ---------------------------------------------------------
// 4. tasks (one task per topic)
//    { _id, task_name, topic_id, date, submitted_by: [user ids] }
// ---------------------------------------------------------
const allUserIds = users.map((u) => u._id);
db.tasks.insertMany([
  { _id: 1, task_name: "HTML Portfolio Page", topic_id: 1, date: ISODate("2020-09-28"), submitted_by: allUserIds },
  { _id: 2, task_name: "Calculator using JS", topic_id: 2, date: ISODate("2020-10-05"), submitted_by: allUserIds.filter((id) => id !== 3) },
  { _id: 3, task_name: "Todo List with DOM", topic_id: 3, date: ISODate("2020-10-12"), submitted_by: allUserIds.filter((id) => ![2, 5].includes(id)) },
  { _id: 4, task_name: "React Counter App", topic_id: 4, date: ISODate("2020-10-19"), submitted_by: allUserIds.filter((id) => ![4, 6, 9].includes(id)) },
  { _id: 5, task_name: "MongoDB Queries", topic_id: 5, date: ISODate("2020-10-26"), submitted_by: allUserIds.filter((id) => ![6, 7, 10, 12].includes(id)) },
  { _id: 6, task_name: "REST API with Express", topic_id: 6, date: ISODate("2020-11-02"), submitted_by: allUserIds },
]);

// ---------------------------------------------------------
// 5. attendance (one document per student per class)
//    { user_id, topic_id, date, status: "present" | "absent" }
// ---------------------------------------------------------
const absences = {
  2: [3],          // 05-Oct: user 3 absent
  3: [2, 8],       // 12-Oct
  4: [4, 9, 11],   // 19-Oct
  5: [6, 7, 13],   // 26-Oct
};
const topicDates = db.topics.find().toArray();
const attendance = [];
topicDates.forEach((topic) => {
  users.forEach((user) => {
    const absentIds = absences[topic._id] || [];
    attendance.push({
      user_id: user._id,
      topic_id: topic._id,
      date: topic.date,
      status: absentIds.includes(user._id) ? "absent" : "present",
    });
  });
});
db.attendance.insertMany(attendance);

// ---------------------------------------------------------
// 6. codekata (problems each student has solved)
//    { user_id, problems_solved, last_solved_on }
// ---------------------------------------------------------
db.codekata.insertMany(
  users.map((user) => ({
    user_id: user._id,
    problems_solved: 20 + ((user._id * 37) % 180), // sample numbers between 20 and 199
    last_solved_on: ISODate("2020-10-30"),
  }))
);

// ---------------------------------------------------------
// 7. company_drives (placement drives)
//    { _id, company, role, drive_date, students_appeared: [user ids] }
// ---------------------------------------------------------
db.company_drives.insertMany([
  { _id: 1, company: "Tech Solutions", role: "Frontend Developer", drive_date: ISODate("2020-10-10"), students_appeared: [1, 2, 3, 4] },
  { _id: 2, company: "CloudNine Systems", role: "Full Stack Developer", drive_date: ISODate("2020-10-16"), students_appeared: [5, 6, 7, 8, 9] },
  { _id: 3, company: "DataBridge", role: "Backend Developer", drive_date: ISODate("2020-10-22"), students_appeared: [10, 11, 12] },
  { _id: 4, company: "PixelCraft", role: "UI Developer", drive_date: ISODate("2020-10-30"), students_appeared: [13, 14, 15, 16, 17, 18] },
  { _id: 5, company: "NextGen Apps", role: "MERN Developer", drive_date: ISODate("2020-11-05"), students_appeared: [19, 20, 21] },
]);

// Helpful indexes for the queries
db.users.createIndex({ mentor_id: 1 });
db.attendance.createIndex({ date: 1, status: 1 });
db.tasks.createIndex({ date: 1 });
db.company_drives.createIndex({ drive_date: 1 });

print("zenclass database created:");
db.getCollectionNames().sort().forEach((name) => print(`  ${name}: ${db[name].countDocuments()} documents`));

// =========================================================
// Zen Class Programme - the 6 queries
// Run AFTER seed.js:  mongosh queries.js
// =========================================================

db = db.getSiblingDB("zenclass");

const octStart = ISODate("2020-10-01");
const novStart = ISODate("2020-11-01");
const rangeStart = ISODate("2020-10-15");
const rangeEnd = ISODate("2020-10-31T23:59:59Z");

// ---------------------------------------------------------
// 1. Find all the topics and tasks which are taught in the month of October
// ---------------------------------------------------------
print("\n1. Topics and tasks taught in October 2020");
printjson(
  db.topics.aggregate([
    { $match: { date: { $gte: octStart, $lt: novStart } } },
    { $lookup: { from: "tasks", localField: "_id", foreignField: "topic_id", as: "tasks" } },
    { $project: { _id: 0, topic_name: 1, date: 1, tasks: "$tasks.task_name" } },
    { $sort: { date: 1 } },
  ]).toArray()
);

// ---------------------------------------------------------
// 2. Find all the company drives which appeared between 15-Oct-2020 and 31-Oct-2020
// ---------------------------------------------------------
print("\n2. Company drives between 15-Oct-2020 and 31-Oct-2020");
printjson(
  db.company_drives
    .find(
      { drive_date: { $gte: rangeStart, $lte: rangeEnd } },
      { _id: 0, company: 1, role: 1, drive_date: 1 }
    )
    .sort({ drive_date: 1 })
    .toArray()
);

// ---------------------------------------------------------
// 3. Find all the company drives and students who appeared for the placement
// ---------------------------------------------------------
print("\n3. Company drives and the students who appeared");
printjson(
  db.company_drives.aggregate([
    { $lookup: { from: "users", localField: "students_appeared", foreignField: "_id", as: "students" } },
    { $project: { _id: 0, company: 1, drive_date: 1, students: "$students.name" } },
    { $sort: { drive_date: 1 } },
  ]).toArray()
);

// ---------------------------------------------------------
// 4. Find the number of problems solved by the user in codekata
// ---------------------------------------------------------
print("\n4. Problems solved by each user in codekata");
printjson(
  db.codekata.aggregate([
    { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "user" } },
    { $unwind: "$user" },
    { $project: { _id: 0, name: "$user.name", problems_solved: 1 } },
    { $sort: { problems_solved: -1 } },
  ]).toArray()
);

// ---------------------------------------------------------
// 5. Find all the mentors who have more than 15 mentees
// ---------------------------------------------------------
print("\n5. Mentors with more than 15 mentees");
printjson(
  db.users.aggregate([
    { $group: { _id: "$mentor_id", mentee_count: { $sum: 1 } } },
    { $match: { mentee_count: { $gt: 15 } } },
    { $lookup: { from: "mentors", localField: "_id", foreignField: "_id", as: "mentor" } },
    { $unwind: "$mentor" },
    { $project: { _id: 0, mentor: "$mentor.name", mentee_count: 1 } },
  ]).toArray()
);

// ---------------------------------------------------------
// 6. Find the number of users who are absent and task is not submitted
//    between 15-Oct-2020 and 31-Oct-2020
//    (absent on a class day AND did not submit that day's task)
// ---------------------------------------------------------
print("\n6. Users absent AND task not submitted, 15-Oct-2020 to 31-Oct-2020");
printjson(
  db.attendance.aggregate([
    { $match: { status: "absent", date: { $gte: rangeStart, $lte: rangeEnd } } },
    { $lookup: { from: "tasks", localField: "topic_id", foreignField: "topic_id", as: "task" } },
    { $unwind: "$task" },
    // keep only the absences where the user is NOT in the task's submitted_by list
    { $match: { $expr: { $not: { $in: ["$user_id", "$task.submitted_by"] } } } },
    { $group: { _id: "$user_id" } },
    { $count: "users_absent_and_not_submitted" },
  ]).toArray()
);

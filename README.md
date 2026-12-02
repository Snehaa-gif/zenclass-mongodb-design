# Zen Class Programme - MongoDB Database Design

A MongoDB database design for a coding bootcamp ("Zen class programme"), with sample data and the queries asked for in the task.

## Files

| File | What it does |
| --- | --- |
| `seed.js` | Creates the `zenclass` database, its 7 collections and sample data |
| `queries.js` | The 6 queries, each printed with its result |

## How to run

```bash
mongosh seed.js      # create the database with sample data
mongosh queries.js   # run all 6 queries
```

## Collections

```
mentors         { _id, name, email, expertise }
users           { _id, name, email, batch, mentor_id }          -> mentors._id
topics          { _id, topic_name, date, batch }
tasks           { _id, task_name, topic_id, date, submitted_by } -> topics._id, users._id[]
attendance      { user_id, topic_id, date, status }              -> users._id, topics._id
codekata        { user_id, problems_solved, last_solved_on }     -> users._id
company_drives  { _id, company, role, drive_date, students_appeared } -> users._id[]
```

**How they connect**
- Each student (`users`) has one mentor (`mentor_id`).
- Each class (`topics`) has one task (`tasks.topic_id`). A task lists the students who submitted it in `submitted_by`.
- `attendance` has one document per student per class, with `status` "present" or "absent".
- `company_drives.students_appeared` lists the students who attended each placement drive.

## Queries

**1. Topics and tasks taught in October**
```js
db.topics.aggregate([
  { $match: { date: { $gte: ISODate("2020-10-01"), $lt: ISODate("2020-11-01") } } },
  { $lookup: { from: "tasks", localField: "_id", foreignField: "topic_id", as: "tasks" } },
  { $project: { _id: 0, topic_name: 1, date: 1, tasks: "$tasks.task_name" } }
])
```

**2. Company drives between 15-Oct-2020 and 31-Oct-2020**
```js
db.company_drives.find(
  { drive_date: { $gte: ISODate("2020-10-15"), $lte: ISODate("2020-10-31T23:59:59Z") } },
  { _id: 0, company: 1, role: 1, drive_date: 1 }
)
```

**3. Company drives and the students who appeared**
```js
db.company_drives.aggregate([
  { $lookup: { from: "users", localField: "students_appeared", foreignField: "_id", as: "students" } },
  { $project: { _id: 0, company: 1, drive_date: 1, students: "$students.name" } }
])
```

**4. Number of problems solved by each user in codekata**
```js
db.codekata.aggregate([
  { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "user" } },
  { $unwind: "$user" },
  { $project: { _id: 0, name: "$user.name", problems_solved: 1 } }
])
```

**5. Mentors with more than 15 mentees**
```js
db.users.aggregate([
  { $group: { _id: "$mentor_id", mentee_count: { $sum: 1 } } },
  { $match: { mentee_count: { $gt: 15 } } },
  { $lookup: { from: "mentors", localField: "_id", foreignField: "_id", as: "mentor" } },
  { $unwind: "$mentor" },
  { $project: { _id: 0, mentor: "$mentor.name", mentee_count: 1 } }
])
```

**6. Number of users who were absent and did not submit the task, 15-Oct-2020 to 31-Oct-2020**
```js
db.attendance.aggregate([
  { $match: { status: "absent", date: { $gte: ISODate("2020-10-15"), $lte: ISODate("2020-10-31T23:59:59Z") } } },
  { $lookup: { from: "tasks", localField: "topic_id", foreignField: "topic_id", as: "task" } },
  { $unwind: "$task" },
  { $match: { $expr: { $not: { $in: ["$user_id", "$task.submitted_by"] } } } },
  { $group: { _id: "$user_id" } },
  { $count: "users_absent_and_not_submitted" }
])
```

## Results with the sample data

1. 4 topics in October: JavaScript Functions, DOM Manipulation, React Introduction, MongoDB Basics, each with its task
2. 3 drives: CloudNine Systems (16 Oct), DataBridge (22 Oct), PixelCraft (30 Oct)
3. All 5 drives, each with the names of the students who appeared
4. Problems solved for all 25 students
5. 1 mentor: Arun Kumar, with 17 mentees
6. 4 users

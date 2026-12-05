import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.SEED_STUDENT_PASSWORD;

if (!url || !serviceRoleKey)
  throw new Error("Supabase environment variables are required.");
if (!password)
  throw new Error("Set SEED_STUDENT_PASSWORD before running student seeds.");

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const students = [
  {
    email: "amal.student@example.com",
    fullName: "Amal Benali",
    displayName: "Amal B.",
  },
  {
    email: "yassine.student@example.com",
    fullName: "Yassine Haddad",
    displayName: "Yassine H.",
  },
  {
    email: "lina.student@example.com",
    fullName: "Lina Karim",
    displayName: "Lina K.",
  },
  {
    email: "nadia.student@example.com",
    fullName: "Nadia Ameziane",
    displayName: "Nadia A.",
  },
];

for (const student of students) {
  const { data, error } = await supabase.auth.admin.createUser({
    email: student.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: student.fullName },
  });

  if (
    error &&
    error.message !==
      "A user with this email address has already been registered"
  ) {
    throw error;
  }

  let userId = data?.user?.id;
  if (!userId) {
    const { data: existing } = await supabase.auth.admin.listUsers({
      perPage: 200,
    });
    userId = existing?.users.find((user) => user.email === student.email)?.id;
  }

  if (userId) {
    await supabase.from("profiles").upsert(
      {
        id: userId,
        email: student.email,
        full_name: student.fullName,
        display_name: student.displayName,
        role: "STUDENT",
      },
      { onConflict: "id" },
    );
  }

  console.log(`Seeded ${student.email}`);
}

const { data: profiles } = await supabase
  .from("profiles")
  .select("id,email,display_name")
  .in(
    "email",
    students.map((student) => student.email),
  );
const profileByEmail = new Map(
  (profiles ?? []).map((profile) => [profile.email, profile.id]),
);

const studentArticles = [
  {
    title: "My English Study Routine",
    content:
      "<h2>Practice every day</h2><p>I read one short text, learn five words and write three sentences.</p>",
    email: "amal.student@example.com",
  },
  {
    title: "A Useful Listening Strategy",
    content:
      "<h2>Predict before listening</h2><p>I read the questions first and predict the names or numbers I may hear.</p>",
    email: "yassine.student@example.com",
  },
];

for (const article of studentArticles) {
  const authorId = profileByEmail.get(article.email);
  if (!authorId) continue;
  const { data: existingArticle } = await supabase
    .from("articles")
    .select("id")
    .eq("title", article.title)
    .maybeSingle();
  if (!existingArticle) {
    await supabase.from("articles").insert({
      title: article.title,
      content: article.content,
      author_id: authorId,
      status: "APPROVED",
      published_at: new Date().toISOString(),
    });
  }
}

const { data: seededQuestions } = await supabase
  .from("questions")
  .select("id,title")
  .in("title", [
    "What is the difference between present simple and present continuous?",
    "How can I improve my English reading speed?",
  ]);

const answerSeeds = [
  {
    title:
      "What is the difference between present simple and present continuous?",
    content:
      "Use present simple for routines and schedules. Use present continuous for actions happening now or temporary situations.",
    email: "amal.student@example.com",
  },
  {
    title: "How can I improve my English reading speed?",
    content:
      "Read short texts every day, underline key words and predict the main idea before checking every unknown word.",
    email: "lina.student@example.com",
  },
];

for (const answer of answerSeeds) {
  const question = seededQuestions?.find((item) => item.title === answer.title);
  const authorId = profileByEmail.get(answer.email);
  if (!question || !authorId) continue;
  await supabase.from("answers").insert({
    question_id: question.id,
    content: answer.content,
    author_id: authorId,
    status: "APPROVED",
  });
}

const { data: articles } = await supabase
  .from("articles")
  .select("id,title")
  .in("title", [
    "How to Build a Strong English Vocabulary",
    "Listening in English: Listen for the Question",
    "My English Study Routine",
  ]);

const commentSeeds = [
  {
    title: "How to Build a Strong English Vocabulary",
    content:
      "I use a vocabulary notebook and review it at the end of each week.",
    email: "nadia.student@example.com",
  },
  {
    title: "Listening in English: Listen for the Question",
    content:
      "Reading the questions first helped me understand where to focus while listening.",
    email: "yassine.student@example.com",
  },
  {
    title: "My English Study Routine",
    content:
      "This routine is simple and realistic. I will try writing three sentences each day.",
    email: "lina.student@example.com",
  },
];

for (const comment of commentSeeds) {
  const article = articles?.find((item) => item.title === comment.title);
  const authorId = profileByEmail.get(comment.email);
  if (!article || !authorId) continue;
  await supabase.from("comments").insert({
    article_id: article.id,
    content: comment.content,
    author_id: authorId,
    status: "APPROVED",
  });
}

console.log("Seeded approved student articles, answers, and comments.");

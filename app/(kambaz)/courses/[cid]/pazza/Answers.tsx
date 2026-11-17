"use client";
// ===== OWNER: P3 =====
// Student's Answers and Instructor's Answers, for questions only.
//  - Student answers: instructors and the answer's author can edit/delete.
//    A student sees the editor while the question has no student answer.
//  - Instructor answers: only instructors can edit/delete.
//    An instructor sees the editor while the question has no instructor answer.
// Phase 2: answers live in store/answersStore.ts; its actions call client.ts.
import { useEffect, useState } from "react";
import { useAnswersStore } from "./store/answersStore";
import { canEdit, isInstructor } from "./permissions";
import RichTextEditor, { isEditorEmpty } from "./RichTextEditor";
import ActionsMenu from "./ActionsMenu";
import useAuthors, { authorName } from "./useAuthors";
import { formatTimestamp } from "./utils/timestamps";
import type { Answer, Post, User } from "./types";

type Role = Answer["authorRole"];
const NO_ANSWERS: Answer[] = [];

export default function Answers({ post, user }: { post: Post; user: User }) {
  const storePostId = useAnswersStore((s) => s.postId);
  const storeAnswers = useAnswersStore((s) => s.answers);
  const loadAnswers = useAnswersStore((s) => s.loadAnswers);
  // Only show answers once the store holds this post's answers.
  const answers = storePostId === post._id ? storeAnswers : NO_ANSWERS;

  useEffect(() => {
    loadAnswers(post._id);
  }, [post._id, loadAnswers]);
  const authors = useAuthors(answers.map((a) => a.author));
  const instructor = isInstructor(user);

  const studentAnswers = answers.filter((a) => a.authorRole === "STUDENT");
  const instructorAnswers = answers.filter((a) => a.authorRole === "INSTRUCTOR");

  const sectionProps = { post, user, authors };
  return (
    <div id="wd-pazza-answers">
      <AnswerSection
        {...sectionProps}
        role="STUDENT"
        title="Student's Answers"
        answers={studentAnswers}
        canModify={(a) => canEdit(user, a)}
        showComposer={studentAnswers.length === 0 && !instructor}
      />
      <AnswerSection
        {...sectionProps}
        role="INSTRUCTOR"
        title="Instructor's Answers"
        answers={instructorAnswers}
        canModify={() => instructor}
        showComposer={instructorAnswers.length === 0 && instructor}
      />
    </div>
  );
}

function AnswerSection({
  post,
  user,
  authors,
  role,
  title,
  answers,
  canModify,
  showComposer,
}: {
  post: Post;
  user: User;
  authors: Record<string, User>;
  role: Role;
  title: string;
  answers: Answer[];
  canModify: (a: Answer) => boolean;
  showComposer: boolean;
}) {
  const slug = role.toLowerCase();
  const addAnswer = useAnswersStore((s) => s.addAnswer);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    if (isEditorEmpty(text)) return setError("Write an answer before submitting.");
    await addAnswer({ post: post._id, author: user._id, authorRole: role, text });
    setText("");
    setError("");
  };

  return (
    <section id={`wd-pazza-${slug}-answers`} className="mt-4 rounded border border-neutral-300 p-4">
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>

      {answers.length === 0 && !showComposer && (
        <p className="text-sm text-neutral-500">
          No {role === "STUDENT" ? "student" : "instructor"} answers yet.
        </p>
      )}

      {answers.map((a) => (
        <AnswerItem
          key={a._id}
          answer={a}
          author={authors[a.author]}
          allowed={canModify(a)}
        />
      ))}

      {showComposer && (
        <div id={`wd-pazza-${slug}-answer-composer`}>
          <p className="mb-1 text-sm font-semibold">Compose an answer</p>
          <RichTextEditor
            id={`wd-pazza-${slug}-answer-editor`}
            value={text}
            onChange={setText}
            placeholder="Type your answer here..."
          />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          <button
            type="button"
            id={`wd-pazza-${slug}-answer-submit`}
            onClick={submit}
            className="mt-2 rounded bg-[#3e6d9c] px-3 py-1 text-white"
          >
            Submit
          </button>
        </div>
      )}
    </section>
  );
}

function AnswerItem({
  answer,
  author,
  allowed,
}: {
  answer: Answer;
  author?: User;
  allowed: boolean;
}) {
  const editAnswer = useAnswersStore((s) => s.editAnswer);
  const removeAnswer = useAnswersStore((s) => s.removeAnswer);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(answer.text);
  const [error, setError] = useState("");

  const startEdit = () => {
    setText(answer.text);
    setError("");
    setEditing(true);
  };
  const save = async () => {
    if (isEditorEmpty(text)) return setError("The answer can't be empty.");
    await editAnswer({ ...answer, text });
    setEditing(false);
  };
  const remove = async () => {
    if (!window.confirm("Delete this answer?")) return;
    await removeAnswer(answer._id);
  };

  return (
    <div id={`wd-pazza-answer-${answer._id}`} className="mb-3 border-b border-neutral-200 pb-3 last:border-b-0">
      <div className="mb-1 flex items-center gap-2 text-sm text-neutral-600">
        <b className="text-neutral-800">{authorName(author)}</b>
        <span>{formatTimestamp(answer.createdAt)}</span>
        {allowed && !editing && (
          <span className="ms-auto">
            <ActionsMenu id={`wd-pazza-answer-actions-${answer._id}`} onEdit={startEdit} onDelete={remove} />
          </span>
        )}
      </div>

      {editing ? (
        <div>
          <RichTextEditor id={`wd-pazza-answer-edit-${answer._id}`} value={text} onChange={setText} />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={save} className="rounded bg-[#3e6d9c] px-3 py-1 text-white">
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded border border-neutral-300 px-3 py-1"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="wd-pazza-html break-words" dangerouslySetInnerHTML={{ __html: answer.text }} />
          {allowed && (
            <button
              type="button"
              id={`wd-pazza-answer-edit-button-${answer._id}`}
              onClick={startEdit}
              className="mt-2 rounded bg-[#3e6d9c] px-3 py-0.5 text-sm text-white"
            >
              Edit
            </button>
          )}
        </>
      )}
    </div>
  );
}

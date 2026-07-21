"use client";

import {
  removeContactMessage,
  removeForumTopic,
  removeRegistration,
} from "@/app/actions/admin";

type Props = { id: string; kind: "registration" | "topic" | "message" };

export default function DeleteForm({ id, kind }: Props) {
  const action = kind === "registration"
    ? removeRegistration
    : kind === "topic"
      ? removeForumTopic
      : removeContactMessage;

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("هل أنت متأكد من الحذف؟ لا يمكن التراجع عن هذا الإجراء.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="small-btn danger">حذف</button>
    </form>
  );
}

/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { notFound } from "next/navigation";

import { auth } from "@/app/(auth)/auth";
import { Chat as PreviewChat } from "@/components/custom/chat";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Next 15+ hands a route segment its params as a Promise.
  const { id } = await params;

  // The session first: the read below is only ever made on a caller's behalf.
  const session = await auth();

  if (!session || !session.user) {
    return notFound();
  }

  // No chat is stored in the shell any more (Ray 2026-12-07): the
  // conversation lives in the shared Sticks engine, so a page always opens
  // with no local history.
  const initialMessages: never[] = [];

  const isPaidUser =
    !session?.user?.is_free_plan &&
    (session?.user?.status === "Active" ||
      session?.user?.status === "Trialing");

  return (
    <PreviewChat
      id={id}
      initialMessages={initialMessages}
      isPaidUser={isPaidUser}
    />
  );
}

"use client";

import { useEffect } from "react";
import { MessagePage } from "@/components/page/MessagePage";

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage eyebrow="Something went wrong" title={["This page didn't load.", "Please try again."]} body="The problem is on our side, not yours. Trying again usually fixes it.">
      <button type="button" className="virya-btn-primary" onClick={() => unstable_retry()}>Try again</button>
      {/* A full page load clears whatever caused the error. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="virya-btn-ghost">Go to the homepage</a>
    </MessagePage>
  );
}

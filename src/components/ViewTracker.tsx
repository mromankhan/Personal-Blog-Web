"use client";

import { useEffect } from "react";
import { db } from "@/firebase/firebaseConfig";
import { doc, updateDoc, increment } from "firebase/firestore";

interface ViewTrackerProps {
  blogId: string;
}

const ViewTracker = ({ blogId }: ViewTrackerProps) => {
  useEffect(() => {
    const sessionKey = `viewed_${blogId}`;

    // If already viewed in this session, skip
    if (sessionStorage.getItem(sessionKey)) {
      return;
    }

    const trackView = async () => {
      try {
        const blogRef = doc(db, "blogs", blogId);
        await updateDoc(blogRef, { views: increment(1) });
        sessionStorage.setItem(sessionKey, "1");
      } catch {
        // Silently fail — view tracking is non-critical
      }
    };

    trackView();
  }, [blogId]);

  return null;
};

export default ViewTracker;

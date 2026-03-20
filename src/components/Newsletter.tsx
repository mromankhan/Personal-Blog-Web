"use client";

import { useState } from "react";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/firebase/firebaseConfig";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  const handleSubscribe = async () => {
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "newsletter"), {
        email: email.toLowerCase().trim(),
        subscribedAt: serverTimestamp(),
      });
      setSubscribed(true);
      setEmail("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubscribe();
    }
  };

  if (subscribed) {
    return (
      <Card className="border-primary/20 bg-primary/5 max-w-md mx-auto">
        <CardContent className="p-8 flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">You&apos;re subscribed!</h3>
          <p className="text-sm text-muted-foreground">
            Thanks for subscribing. You&apos;ll be the first to know about new articles.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/60 max-w-md mx-auto overflow-hidden">
      {/* Gradient accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-purple-500 to-pink-500" />
      <CardContent className="p-8">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 mx-auto">
          <Mail className="w-6 h-6 text-primary" />
        </div>

        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-1">
            No spam, ever.
          </h3>
          <p className="text-sm text-muted-foreground">
            Get notified whenever a new article drops. Unsubscribe any time.
          </p>
        </div>

        {/* Input + Button */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 h-10"
            disabled={loading}
            aria-label="Email address"
          />
          <Button
            onClick={handleSubscribe}
            disabled={loading}
            className="h-10 px-5 bg-primary hover:bg-primary/90 text-primary-foreground gap-2 shrink-0"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Subscribing...</>
            ) : (
              "Subscribe"
            )}
          </Button>
        </div>

        {error && (
          <p className="text-destructive text-xs mt-2 text-center">{error}</p>
        )}
      </CardContent>
    </Card>
  );
};

export default Newsletter;

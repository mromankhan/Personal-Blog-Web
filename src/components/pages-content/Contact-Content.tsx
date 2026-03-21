"use client";
import Navbar from '@/components/Navbar';
import { db } from '@/firebase/firebaseConfig';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Mail, User, MessageSquare, Send, Github, Twitter, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';

const socials = [
  { icon: Github, label: "GitHub", handle: "@mromankhan" },
  { icon: Twitter, label: "Twitter", handle: "@mromankhan" },
  { icon: Linkedin, label: "LinkedIn", handle: "Muhammad Roman" },
];

const ContactContent = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "messages"), {
        name, email, message,
        createdAt: serverTimestamp(),
      });
      setName(""); setEmail(""); setMessage("");
      toast.success("Message sent! I'll get back to you soon.");
    } catch (e) {
      void e;
      toast.error("Failed to send. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <ToastContainer position="top-center" theme="colored" />

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/3 w-96 h-96 bg-primary/8 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

            {/* Left — Info */}
            <div>
              <div className="text-sm font-medium text-primary mb-2">Get in Touch</div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Let&apos;s <span className="gradient-text">talk</span>
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                Have a question, collaboration idea, or just want to say hi?
                I&apos;d love to hear from you. Drop a message and I&apos;ll get back within 24 hours.
              </p>

              {/* Contact info */}
              <div className="space-y-4 mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium text-foreground">mromankhan005@gmail.com</p>
                  </div>
                </div>
              </div>

              {/* Socials */}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">Find me on</p>
                <div className="flex gap-3">
                  {socials.map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="w-10 h-10 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 flex items-center justify-center cursor-pointer transition-colors group"
                      title={label}
                    >
                      <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Form */}
            <Card className="border-border/60 shadow-sm">
              <CardContent className="p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Your Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="name" type="text" placeholder="Muhammad Roman"
                        value={name} onChange={(e) => setName(e.target.value)}
                        className="pl-10" required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email" type="email" placeholder="you@example.com"
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        className="pl-10" required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message">Message</Label>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Textarea
                        id="message" placeholder="What's on your mind?"
                        value={message} onChange={(e) => setMessage(e.target.value)}
                        className="pl-10 min-h-[140px] resize-none" required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit" disabled={loading}
                    className="w-full h-11 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                  >
                    {loading ? (
                      <><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Sending...</>
                    ) : (
                      <><Send className="w-4 h-4" /> Send Message</>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </>
  );
};

export default ContactContent;

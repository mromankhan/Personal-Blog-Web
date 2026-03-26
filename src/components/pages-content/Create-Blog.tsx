"use client";
import Navbar from '@/components/Navbar';
import { db } from '@/firebase/firebaseConfig';
import { addDoc, collection, doc, getDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState, KeyboardEvent } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import RichTextInput from '@/components/RichTextInput';
import { useSearchParams } from 'next/navigation';
import { Loader2, ImagePlus, PenLine, X, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';

const MAX_TAGS = 5;

const CreateBlogContent = () => {
  const searchParams = useSearchParams();
  const blogId = searchParams.get("blogId");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pic, setPic] = useState<File | null>(null);
  const [picPreview, setPicPreview] = useState<string>("");
  const [existingPic, setExistingPic] = useState("");
  const [currentDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  // AI generation state
  const [aiTopic, setAiTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  // Tags state
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (blogId) {
      const fetchBlog = async () => {
        const docRef = doc(db, "blogs", blogId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title);
          setDescription(data.description);
          setExistingPic(data.pic);
          setTags(Array.isArray(data.tags) ? data.tags : []);
        }
      };
      fetchBlog();
    }
  }, [blogId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setPic(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPicPreview(url);
    }
  };

  const addTag = (raw: string) => {
    const normalized = raw.trim().toLowerCase().replace(/,+$/, "").trim();
    if (!normalized) return;
    if (tags.length >= MAX_TAGS) {
      toast.info(`Maximum ${MAX_TAGS} tags allowed.`);
      return;
    }
    if (tags.includes(normalized)) {
      setTagInput("");
      return;
    }
    setTags(prev => [...prev, normalized]);
    setTagInput("");
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
      // Remove last tag on backspace when input is empty
      setTags(prev => prev.slice(0, -1));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(t => t !== tagToRemove));
  };

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) {
      toast.error("Enter a topic first.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/generate-blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: aiTopic }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Generation failed.");
        return;
      }
      setTitle(data.title);
      setDescription(data.content);
      if (Array.isArray(data.tags) && data.tags.length > 0) {
        setTags(data.tags.slice(0, MAX_TAGS));
      }
      setAiOpen(false);
      setAiTopic("");
      toast.success("Blog generated! Review and publish.");
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "my_blog_uploads");
    formData.append("cloud_name", "dtqfdhyhb");
    const res = await fetch("https://api.cloudinary.com/v1_1/dtqfdhyhb/image/upload?resource_type=raw", {
      method: "POST", body: formData,
    });
    const data = await res.json();
    if (!res.ok || !data.secure_url) throw new Error("Upload failed");
    return data.secure_url;
  };

  const handleBlogSubmission = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required.");
      return;
    }
    if (!pic && !existingPic) {
      toast.error("Please upload a cover image.");
      return;
    }
    setLoading(true);
    try {
      const imageUrl = pic ? await uploadToCloudinary(pic) : existingPic;
      const blogData = {
        title,
        description,
        pic: imageUrl,
        currentDate,
        likes: 0,
        dislikes: 0,
        tags,
        views: 0,
      };

      if (blogId) {
        // When editing, preserve existing likes/dislikes/views — don't reset them
        const { likes: _l, dislikes: _d, views: _v, ...updateData } = blogData;
        await updateDoc(doc(db, "blogs", blogId), { ...updateData, tags });
        toast.success("Blog updated successfully!");
      } else {
        await addDoc(collection(db, "blogs"), blogData);
        toast.success("Blog published successfully!");
      }
      setTitle(""); setDescription(""); setPic(null); setPicPreview(""); setExistingPic(""); setTags([]);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const previewSrc = picPreview || existingPic;

  return (
    <>
      <Navbar />
      <ToastContainer position="top-center" theme="colored" />

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <PenLine className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{blogId ? "Edit Article" : "New Article"}</h1>
            <p className="text-sm text-muted-foreground">{blogId ? "Update your post" : "Share your thoughts with the world"}</p>
          </div>
        </div>

        {/* AI Generator Panel */}
        <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 overflow-hidden">
          <button
            type="button"
            onClick={() => setAiOpen(prev => !prev)}
            className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-primary/10 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">Generate with AI</span>
              <span className="text-xs text-muted-foreground hidden sm:inline">— Enter a topic, get a full blog draft</span>
            </div>
            {aiOpen ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>

          {aiOpen && (
            <div className="px-5 pb-5 pt-1 border-t border-primary/20 space-y-3">
              <p className="text-xs text-muted-foreground">
                AI will generate a title, full content in markdown, and relevant tags. You can edit everything before publishing.
              </p>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="e.g. How to build REST APIs with Next.js and Firebase"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAiGenerate(); }}
                  className="flex-1"
                  disabled={aiLoading}
                />
                <Button
                  type="button"
                  onClick={handleAiGenerate}
                  disabled={aiLoading || !aiTopic.trim()}
                  className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
                >
                  {aiLoading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> Generate</>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        <Card className="border-border/60">
          <CardContent className="p-6 md:p-8 space-y-6">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title" type="text"
                placeholder="Give your article a compelling title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-base h-12"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label>Content</Label>
              <div className="rounded-lg border border-input overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                <RichTextInput value={description} onChange={setDescription} />
              </div>
            </div>

            {/* Tags Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="tags">Tags</Label>
                <span className="text-xs text-muted-foreground">{tags.length}/{MAX_TAGS}</span>
              </div>

              {/* Tags display + input combined */}
              <div className="min-h-[44px] flex flex-wrap items-center gap-2 p-2.5 rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 transition-colors">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="gap-1 pr-1 text-xs font-medium"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-0.5 rounded-full hover:bg-foreground/20 p-0.5 transition-colors"
                      aria-label={`Remove tag ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {tags.length < MAX_TAGS && (
                  <input
                    id="tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
                    placeholder={tags.length === 0 ? "Add tags (press Enter or comma)" : "Add another..."}
                    className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                  />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Press <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">Enter</kbd> or{" "}
                <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">,</kbd> to add a tag. Max {MAX_TAGS} tags.
              </p>
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <Label>Cover Image</Label>
              {previewSrc && (
                <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-border mb-3">
                  <Image src={previewSrc} alt="Preview" fill className="object-cover" />
                </div>
              )}
              <label
                htmlFor="image-upload"
                className="flex items-center justify-center gap-2 w-full h-12 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer transition-colors text-sm text-muted-foreground"
              >
                <ImagePlus className="w-4 h-4" />
                {previewSrc ? "Change image" : "Upload cover image"}
              </label>
              <input
                id="image-upload" type="file" accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Submit */}
            <Button
              type="button"
              disabled={loading}
              onClick={handleBlogSubmission}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium gap-2"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> {blogId ? "Updating..." : "Publishing..."}</>
              ) : (
                blogId ? "Update Article" : "Publish Article"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default CreateBlogContent;

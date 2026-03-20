"use client";
import Navbar from '@/components/Navbar';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Code2, Rocket, Users, Lightbulb } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

const timeline = [
  {
    icon: Lightbulb,
    title: "The Spark of Curiosity",
    year: "Early Days",
    description:
      "Roman's coding journey began in high school when he stumbled upon Python. What started as curiosity quickly turned into passion — spending countless hours experimenting with code and building small projects.",
  },
  {
    icon: Code2,
    title: "Diving Deeper",
    year: "Skill Building",
    description:
      "After mastering the basics, Roman explored data structures, algorithms, and web development. Online courses, bootcamps, and freelance projects helped him build a rock-solid foundation.",
  },
  {
    icon: Rocket,
    title: "Taking on Challenges",
    year: "Growth Phase",
    description:
      "From contributing to open-source to building his own applications, Roman pushed his limits. Each obstacle became a stepping stone toward becoming the skilled developer he is today.",
  },
  {
    icon: Users,
    title: "Giving Back",
    year: "Today",
    description:
      "Now Roman is a mentor — writing tutorials, giving talks, and helping new coders find their footing. For him, coding is more than a profession; it's a lifelong journey of learning and sharing.",
  },
];

const stats = [
  { label: "Years of Experience", value: "5+" },
  { label: "Projects Built", value: "30+" },
  { label: "Blog Articles", value: "50+" },
  { label: "Community Members", value: "10K+" },
];

const AboutContent = () => {
  const [animationData, setAnimationData] = useState(null);

  useEffect(() => {
    fetch("/animationImgData.json")
      .then((res) => res.json())
      .then((data) => setAnimationData(data))
      .catch((err) => console.error("Error loading animation:", err));
  }, []);

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-12 max-w-4xl mx-auto">
            {/* Animation */}
            <div className="flex-shrink-0">
              <div className="w-48 h-48 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden border border-border">
                {animationData ? (
                  <Lottie animationData={animationData} loop style={{ width: 180, height: 180 }} />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary/20" />
                )}
              </div>
            </div>

            {/* Text */}
            <div>
              <div className="text-sm font-medium text-primary mb-2">About Me</div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Hi, I&apos;m <span className="gradient-text">Roman</span> 👋
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-4">
                A passionate software developer and tech enthusiast. I created this blog to share my experiences,
                tips, and tutorials on various programming languages and technologies.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether you&apos;re just starting out or looking to sharpen your skills,
                you&apos;ll find a variety of resources here. Let&apos;s explore the world of programming together!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-secondary/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-14">
            <div className="text-sm font-medium text-primary mb-2">My Story</div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">Roman&apos;s Journey as a Coder</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              From curious beginner to seasoned developer — here&apos;s how it unfolded.
            </p>
          </div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-border hidden sm:block" />

            <div className="space-y-8">
              {timeline.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex gap-6 sm:gap-8 items-start">
                    {/* Icon */}
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center z-10 relative">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                    {/* Content */}
                    <Card className="flex-1 border-border/60 hover:border-primary/30 transition-colors">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-foreground text-lg">{item.title}</h3>
                          <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-full">{item.year}</span>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutContent;

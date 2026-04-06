"use client";

import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    quote:
      "Crewly has completely transformed how we source contractors. What used to take days of phone calls now takes under an hour.",
    author: "Sarah Jenkins",
    role: "Operations Manager",
    company: "BuildRight Construction",
    rating: 5,
  },
  {
    quote:
      "We had 3 contractors sitting idle for weeks. Within 48 hours of listing them on Crewly, all three were booked. The ROI is incredible.",
    author: "Marcus Thompson",
    role: "Director",
    company: "Thompson Staffing Solutions",
    rating: 5,
  },
  {
    quote:
      "The transparency is what sets Crewly apart. I can see rates, availability, and certifications upfront — no surprises.",
    author: "Rachel Okonkwo",
    role: "Project Manager",
    company: "Meridian Infrastructure",
    rating: 5,
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 md:py-28 bg-bg-section">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand/30 text-sm font-medium text-text-primary mb-4">
            Testimonials
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold text-text-primary mb-4 mask-reveal">
            Trusted by companies across India
          </h2>
          <p className="text-text-secondary text-lg">
            Here&apos;s what our users say about Crewly.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.author}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="h-full flex flex-col">
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className="fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-text-primary text-base leading-relaxed flex-1 mb-6">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>

                {/* Author */}
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {testimonial.author
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        {testimonial.author}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {testimonial.role}, {testimonial.company}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

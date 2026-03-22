"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-bg-section py-20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/60 text-sm font-medium text-text-primary mb-4">
            Contact
          </span>
          <h1 className="text-4xl md:text-5xl font-semibold text-text-primary mb-6">
            Get in touch
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Have a question about Crewly? Want to discuss enterprise pricing?
            We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-text-primary mb-6">
                  Contact Information
                </h2>
                <p className="text-text-secondary mb-8">
                  Our team is available Monday to Friday, 9am – 6pm GMT.
                </p>
              </div>

              <div className="space-y-4">
                <Card className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 bg-secondary/60 rounded-xl flex items-center justify-center shrink-0">
                    <Mail size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary mb-0.5">Email</p>
                    <p className="text-sm font-medium text-text-primary">hello@crewly.io</p>
                  </div>
                </Card>

                <Card className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 bg-secondary/60 rounded-xl flex items-center justify-center shrink-0">
                    <Phone size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary mb-0.5">Phone</p>
                    <p className="text-sm font-medium text-text-primary">+44 (0) 20 7123 4567</p>
                  </div>
                </Card>

                <Card className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 bg-secondary/60 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary mb-0.5">Address</p>
                    <p className="text-sm font-medium text-text-primary">
                      71-75 Shelton Street, London WC2H 9JQ
                    </p>
                  </div>
                </Card>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card className="p-8">
                <h3 className="text-lg font-semibold text-text-primary mb-6">Send us a message</h3>
                <form className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input label="First Name" placeholder="John" required />
                    <Input label="Last Name" placeholder="Smith" required />
                  </div>
                  <Input label="Email" type="email" placeholder="john@company.com" required />
                  <Input label="Company" placeholder="Your company name" />
                  <Select
                    label="Subject"
                    options={[
                      { value: "general", label: "General Inquiry" },
                      { value: "sales", label: "Sales & Pricing" },
                      { value: "support", label: "Technical Support" },
                      { value: "partnership", label: "Partnership" },
                    ]}
                  />
                  <Textarea label="Message" placeholder="Tell us how we can help..." rows={5} required />
                  <Button type="submit" className="gap-2">
                    <Send size={16} />
                    Send Message
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

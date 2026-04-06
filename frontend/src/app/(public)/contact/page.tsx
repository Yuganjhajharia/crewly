"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Mail, Phone, MapPin, Send, MessageSquare } from "lucide-react";

export default function ContactPage() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-bg-section pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(242,231,161,0.2),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(220,231,242,0.4),transparent_50%)]" />
        
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-black/5 text-sm font-medium text-text-primary mb-6 shadow-sm"
          >
            <MessageSquare size={16} className="text-secondary-foreground" />
            <span>Contact Us</span>
          </motion.div>
          <motion.h1 
            {...fadeIn}
            className="text-5xl md:text-6xl font-semibold text-text-primary mb-6 tracking-tight"
          >
            Get in touch
          </motion.h1>
          <motion.p 
            {...fadeIn}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed"
          >
            Have a question about Crewly? Want to discuss enterprise pricing?
            We&apos;d love to hear from you.
          </motion.p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-bg-main relative">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
            
            {/* Contact Info */}
            <motion.div 
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={stagger}
              className="lg:col-span-5 space-y-8 lg:sticky lg:top-24"
            >
              <motion.div variants={fadeIn}>
                <h2 className="text-3xl font-semibold text-text-primary mb-4 tracking-tight">
                  How can we help?
                </h2>
                <p className="text-text-secondary text-lg leading-relaxed">
                  Our team is available Monday to Friday, <br className="hidden sm:block" /> 9am – 6pm GMT to assist you.
                </p>
              </motion.div>

              <div className="space-y-4">
                <motion.div variants={fadeIn}>
                  <Card className="flex items-center gap-5 p-6 border-transparent bg-white shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.04)] transition-shadow duration-300">
                    <div className="w-12 h-12 bg-secondary/30 rounded-2xl flex items-center justify-center shrink-0 text-text-primary">
                      <Mail size={22} className="text-text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary font-medium mb-1">Email Support</p>
                      <a href="mailto:hello@crewly.io" className="text-base font-semibold text-text-primary hover:text-text-secondary transition-colors">
                        hello@crewly.io
                      </a>
                    </div>
                  </Card>
                </motion.div>

                <motion.div variants={fadeIn}>
                  <Card className="flex items-center gap-5 p-6 border-transparent bg-white shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.04)] transition-shadow duration-300">
                    <div className="w-12 h-12 bg-success-bg/50 rounded-2xl flex items-center justify-center shrink-0 text-text-primary">
                      <Phone size={22} className="text-text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary font-medium mb-1">Phone Enquiries</p>
                      <a href="tel:+442071234567" className="text-base font-semibold text-text-primary hover:text-text-secondary transition-colors">
                        +44 (0) 20 7123 4567
                      </a>
                    </div>
                  </Card>
                </motion.div>

                <motion.div variants={fadeIn}>
                  <Card className="flex flex-col sm:flex-row sm:items-center gap-5 p-6 border-transparent bg-white shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.04)] transition-shadow duration-300">
                    <div className="w-12 h-12 bg-brand/30 rounded-2xl flex items-center justify-center shrink-0 text-text-primary">
                      <MapPin size={22} className="text-text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary font-medium mb-1">London Office</p>
                      <p className="text-base font-semibold text-text-primary">
                        71-75 Shelton Street, <br className="hidden sm:block" /> London WC2H 9JQ
                      </p>
                    </div>
                  </Card>
                </motion.div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-7"
            >
              <Card className="p-8 md:p-10 border-black/5 shadow-[0_8px_40px_rgba(0,0,0,0.04)] bg-white rounded-3xl">
                <div className="mb-8">
                  <h3 className="text-2xl font-semibold text-text-primary tracking-tight mb-2">Send us a message</h3>
                  <p className="text-text-secondary">Fill out the form below and we&apos;ll get back to you shortly.</p>
                </div>
                
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="First Name" placeholder="John" required className="bg-bg-main border-black/5 focus:border-black/20 focus:ring-black/5" />
                    <Input label="Last Name" placeholder="Smith" required className="bg-bg-main border-black/5 focus:border-black/20 focus:ring-black/5" />
                  </div>
                  
                  <Input label="Email Address" type="email" placeholder="john@company.com" required className="bg-bg-main border-black/5 focus:border-black/20 focus:ring-black/5" />
                  <Input label="Company" placeholder="Your company name" className="bg-bg-main border-black/5 focus:border-black/20 focus:ring-black/5" />
                  
                  <Select
                    label="Subject"
                    className="bg-bg-main border-black/5 focus:border-black/20 focus:ring-black/5"
                    options={[
                      { value: "general", label: "General Inquiry" },
                      { value: "sales", label: "Sales & Pricing" },
                      { value: "support", label: "Technical Support" },
                      { value: "partnership", label: "Partnership" },
                    ]}
                  />
                  
                  <Textarea 
                    label="Message" 
                    placeholder="Tell us how we can help..." 
                    rows={5} 
                    required 
                    className="bg-bg-main border-black/5 focus:border-black/20 focus:ring-black/5 resize-none"
                  />
                  
                  <Button type="submit" className="w-full sm:w-auto px-8 gap-2 bg-text-primary hover:bg-text-primary/90 text-white rounded-xl h-12 text-base font-medium transition-all hover:scale-[1.02] active:scale-[0.98]">
                    <Send size={18} />
                    Send Message
                  </Button>
                </form>
              </Card>
            </motion.div>
            
          </div>
        </div>
      </section>
    </div>
  );
}

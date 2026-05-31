"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, Package, RefreshCw, ShieldCheck, CreditCard } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string | React.ReactNode;
}

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs: { category: string; icon: React.ReactNode; items: FAQItem[] }[] = [
    {
      category: "Orders & Shipping",
      icon: <Package className="w-6 h-6" />,
      items: [
        {
          question: "How long does delivery take?",
          answer: "Standard delivery timelines are 5–10 business days from the date of dispatch within India. Made-to-order and customised items carry additional production lead times of 7–21 business days."
        },
        {
          question: "Can I cancel my order?",
          answer: "You may request cancellation of a Standard (non-customised) Order within 12 hours of placing the Order, provided it has not been dispatched. Custom and Made-to-Order items cannot be cancelled once the manufacturing process has commenced."
        },
        {
          question: "Do you offer international shipping?",
          answer: "Yes, international delivery is available to select countries. Please note that customs regulations, import duties, and taxes levied by the destination country are the responsibility of the recipient."
        }
      ]
    },
    {
      category: "Returns & Exchanges",
      icon: <RefreshCw className="w-6 h-6" />,
      items: [
        {
          question: "What is your return policy?",
          answer: (
            <>
              <p className="font-semibold text-red-600 mb-2">Jashoda Jewels operates a strict NO RETURN policy. All sales are final.</p>
              <p>In limited exceptional circumstances (damaged product, wrong item, or manufacturing defect), returns may be considered subject to strict conditions and must be reported within 24-48 hours of delivery.</p>
            </>
          )
        },
        {
          question: "Can I exchange a customized piece?",
          answer: "Custom jewellery, 999 silver coins and bars, and used or tampered items are strictly non-returnable and non-exchangeable under any circumstances."
        }
      ]
    },
    {
      category: "Product Care",
      icon: <ShieldCheck className="w-6 h-6" />,
      items: [
        {
          question: "How should I care for my 925 Sterling Silver?",
          answer: "Store jewellery in a sealed zip-lock pouch or airtight container. Avoid contact with water, household chemicals, and perfumes. Clean gently with a soft silver polishing cloth."
        },
        {
          question: "Does sterling silver tarnish?",
          answer: "Yes, 925 Sterling Silver naturally tarnishes over time due to the oxidation of the copper alloy content when exposed to air, moisture, and certain chemicals. This is a natural property and not a defect."
        }
      ]
    },
    {
      category: "Payments",
      icon: <CreditCard className="w-6 h-6" />,
      items: [
        {
          question: "What payment methods do you accept?",
          answer: "We accept Unified Payments Interface (UPI), Debit/Credit Cards (Visa, MasterCard, RuPay), Net Banking, and various Digital Wallets through secure payment gateways."
        },
        {
          question: "Is my payment information secure?",
          answer: "Yes, all online transactions are processed through secure, PCI-DSS compliant payment gateways. We do not store card numbers or sensitive payment credentials on our servers."
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      <div className="max-w-4xl mx-auto px-6 pt-12">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-serif text-[#131e42] mb-4">Frequently Asked Questions</h1>
          <p className="text-xl text-luxury-pink font-medium mb-6">How can we help you?</p>
          <div className="w-16 h-1 bg-luxury-pink mx-auto rounded-full"></div>
        </motion.div>

        {/* FAQ Sections */}
        <div className="space-y-10">
          {faqs.map((section, sectionIndex) => (
            <motion.div 
              key={sectionIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sectionIndex * 0.1 }}
              className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-stone-200"
            >
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-stone-100">
                <div className="p-2 bg-luxury-pink/10 rounded-lg text-luxury-pink">
                  {section.icon}
                </div>
                <h2 className="text-2xl font-serif text-[#131e42]">{section.category}</h2>
              </div>

              <div className="space-y-4">
                {section.items.map((item, itemIndex) => {
                  const globalIndex = sectionIndex * 100 + itemIndex;
                  const isOpen = openIndex === globalIndex;

                  return (
                    <div 
                      key={itemIndex}
                      className={`border rounded-2xl overflow-hidden transition-colors duration-300 ${isOpen ? 'border-luxury-pink/30 bg-stone-50/50' : 'border-stone-100 hover:border-luxury-pink/20'}`}
                    >
                      <button
                        onClick={() => toggleAccordion(globalIndex)}
                        className="w-full flex items-center justify-between p-5 text-left focus:outline-none"
                      >
                        <span className="font-semibold text-[#131e42] pr-4">{item.question}</span>
                        <ChevronDown 
                          className={`w-5 h-5 text-luxury-pink transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                          >
                            <div className="p-5 pt-0 text-charcoal/80 leading-relaxed">
                              {item.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Contact CTA */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 bg-[#131e42] rounded-3xl p-8 md:p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10 pointer-events-none">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_white_0%,_transparent_100%)]"></div>
          </div>
          
          <div className="relative z-10">
            <HelpCircle className="w-12 h-12 text-luxury-pink mx-auto mb-4" />
            <h3 className="text-2xl font-serif text-white mb-4">Still have questions?</h3>
            <p className="text-white/80 mb-8 max-w-lg mx-auto">
              Can't find the answer you're looking for? Please chat to our friendly team or reach out to us at <span className="text-luxury-pink font-semibold">jashodajewels@gmail.com</span>
            </p>
            <a 
              href="mailto:jashodajewels@gmail.com"
              className="inline-block bg-luxury-pink text-white px-8 py-3 rounded-full font-medium hover:bg-rose-400 transition-colors duration-300"
            >
              Contact Support
            </a>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default FAQPage;

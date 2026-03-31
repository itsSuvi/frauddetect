"use client";

import { useState } from "react";
import { 
    Plus, 
    Send, 
    ShieldAlert, 
    User, 
    DollarSign, 
    ArrowRightLeft,
    AlertTriangle,
    Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ManualInputFormProps {
    onSuccess: () => void;
}

export default function ManualInputForm({ onSuccess }: ManualInputFormProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAttacking, setIsAttacking] = useState(false);
    const [formData, setFormData] = useState({
        amount: "",
        sender: "",
        senderAccount: "ACC-MANUAL",
        receiver: "",
        receiverAccount: "ACC-RECEIVE",
        type: "TRANSFER",
        oldbalanceOrg: "",
        newbalanceOrig: "",
        oldbalanceDest: "0",
        newbalanceDest: "0"
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const response = await fetch("http://localhost:8000/transaction", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    amount: parseFloat(formData.amount),
                    oldbalanceOrg: parseFloat(formData.oldbalanceOrg || "0"),
                    newbalanceOrig: parseFloat(formData.newbalanceOrig || "0"),
                    oldbalanceDest: parseFloat(formData.oldbalanceDest || "0"),
                    newbalanceDest: parseFloat(formData.newbalanceDest || "0")
                }),
            });
            if (response.ok) {
                setIsOpen(false);
                onSuccess();
            }
        } catch (error) {
            console.error("Submission failed", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const triggerAttack = async () => {
        setIsAttacking(true);
        try {
            const response = await fetch("http://localhost:8000/simulate-attack", {
                method: "POST"
            });
            if (response.ok) {
                onSuccess();
                // Play some dramatic sound or effect if needed
            }
        } catch (error) {
            console.error("Attack failed", error);
        } finally {
            setIsAttacking(false);
        }
    };

    return (
        <div className="relative z-20">
            <div className="flex gap-4 mb-6">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg text-white text-sm font-semibold hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all active:scale-95"
                >
                    <Plus className="w-4 h-4" />
                    New Transaction
                </button>
                
                <button
                    onClick={triggerAttack}
                    disabled={isAttacking}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-bold hover:bg-red-500/20 transition-all active:scale-95 disabled:opacity-50"
                >
                    {isAttacking ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <ShieldAlert className="w-4 h-4" />
                    )}
                    Attack System
                </button>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -20, height: 0 }}
                        className="overflow-hidden mb-8"
                    >
                        <form 
                            onSubmit={handleSubmit}
                            className="glass-card p-6 border-white/5 space-y-6"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <ArrowRightLeft className="w-4 h-4 text-purple-400" />
                                    Manual Transaction Injection
                                </h3>
                                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                                    Adversarial Input Mode
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Amount & Type */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1.5">Amount ($)</label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                            <input
                                                type="number"
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                                                placeholder="0.00"
                                                value={formData.amount}
                                                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1.5">Transaction Type</label>
                                        <select
                                            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-4 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors appearance-none"
                                            value={formData.type}
                                            onChange={(e) => setFormData({...formData, type: e.target.value})}
                                        >
                                            <option value="TRANSFER">TRANSFER</option>
                                            <option value="CASH_OUT">CASH_OUT</option>
                                            <option value="PAYMENT">PAYMENT</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Sender Details */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1.5">Sender Name</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                                                placeholder="Full Name"
                                                value={formData.sender}
                                                onChange={(e) => setFormData({...formData, sender: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1.5 text-ellipsis overflow-hidden">Old Balance</label>
                                            <input
                                                type="number"
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                                                placeholder="0"
                                                value={formData.oldbalanceOrg}
                                                onChange={(e) => setFormData({...formData, oldbalanceOrg: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1.5">New Balance</label>
                                            <input
                                                type="number"
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                                                placeholder="0"
                                                value={formData.newbalanceOrig}
                                                onChange={(e) => setFormData({...formData, newbalanceOrig: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Receiver Details */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1.5">Receiver Name</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                                                placeholder="Full Name"
                                                value={formData.receiver}
                                                onChange={(e) => setFormData({...formData, receiver: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-2.5">
                                        <div className="flex items-center gap-2 mb-1">
                                            <AlertTriangle className="w-3 h-3 text-yellow-500" />
                                            <span className="text-[9px] font-bold text-yellow-500 uppercase">Pro Tip</span>
                                        </div>
                                        <p className="text-[9px] text-slate-400 leading-tight">
                                            To test <b>Account Wipe</b> detection, set New Balance to 0 and Amount equal to Old Balance.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="px-4 py-2 rounded-lg text-slate-400 text-sm hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded-lg text-sm font-bold hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    Analyze & Inject
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

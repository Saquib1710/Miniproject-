import { motion } from "framer-motion";
import { Check, KeyRound, Fingerprint, ScanFace } from "lucide-react";

/**
 * Step data for the 3-step MFA flow.
 */
const steps = [
  { id: 1, label: "OTP Verification",  icon: KeyRound },
  { id: 2, label: "Fingerprint",       icon: Fingerprint },
  { id: 3, label: "Face Recognition",  icon: ScanFace },
];

/**
 * StepIndicator — Displays a 3-step progress bar for the MFA flow.
 * @param {number} currentStep — Current active step (1, 2, or 3)
 * @param {number[]} completedSteps — Array of completed step IDs
 */
export default function StepIndicator({ currentStep = 1, completedSteps = [] }) {
  return (
    <div className="flex items-center justify-center w-full max-w-xl mx-auto py-6">
      {steps.map((step, index) => {
        const isCompleted = completedSteps.includes(step.id);
        const isActive = step.id === currentStep;
        const Icon = step.icon;

        return (
          <div key={step.id} className="flex items-center">
            {/* Step Circle */}
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{
                  scale: isActive ? 1.1 : 1,
                  transition: { type: "spring", stiffness: 300 },
                }}
                className={`relative w-12 h-12 rounded-full flex items-center justify-center
                           border-2 transition-all duration-300
                           ${isCompleted
                             ? "bg-[#10b981] border-[#10b981] shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                             : isActive
                               ? "bg-[#00d4ff]/15 border-[#00d4ff] shadow-[0_0_20px_rgba(0,212,255,0.3)]"
                               : "bg-[#1f2937] border-[#374151]"
                           }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <Icon
                    className={`w-5 h-5 ${isActive ? "text-[#00d4ff]" : "text-[#6b7280]"}`}
                  />
                )}

                {/* Active pulse ring */}
                {isActive && !isCompleted && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-[#00d4ff]"
                    initial={{ scale: 1, opacity: 0.5 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
              </motion.div>

              {/* Step Label */}
              <span
                className={`mt-2 text-xs font-medium whitespace-nowrap
                           ${isCompleted
                             ? "text-[#10b981]"
                             : isActive
                               ? "text-[#00d4ff]"
                               : "text-[#6b7280]"
                           }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector Line (not after last step) */}
            {index < steps.length - 1 && (
              <div className="relative w-16 sm:w-24 h-0.5 mx-2 mb-6">
                {/* Background line */}
                <div className="absolute inset-0 bg-[#1f2937] rounded-full" />
                {/* Filled line */}
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#10b981] to-[#00d4ff] rounded-full"
                  initial={{ width: "0%" }}
                  animate={{
                    width: isCompleted ? "100%" : "0%",
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

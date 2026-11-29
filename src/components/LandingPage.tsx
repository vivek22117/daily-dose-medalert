import { useEffect, useState } from "react";
import { welcomeMessage } from "@/api/service";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { ModeToggle } from "./theme/mode-toggle";

const LandingPage = () => {
  const [message, setMessage] = useState("");
  const [thought, setThought] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWelcomeMessage = async () => {
      try {
        const response = await welcomeMessage();
        if (response.remote === "success" && response.data) {
          setMessage(
            response.data.message || "Welcome to the Medication Reminder App!",
          );
          setThought(response.data.thought || "");
        } else {
          setMessage("Welcome to the Medication Reminder App!");
          setThought("");
        }
      } catch (err) {
        console.error("Error fetching welcome message:", err);
        setMessage("Welcome to the Medication Reminder App!");
      } finally {
        setLoading(false);
      }
    };

    fetchWelcomeMessage();
  }, []);

  const handleContinue = () => {
    navigate("/home");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 dark:from-background to-green-100 dark:to-green-950">
      {/* Top bar theme toggle */}
      <ModeToggle floating />
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1200&q=80')",
          backgroundBlendMode: "overlay",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mx-auto mb-6">
            <img
              src="https://images.unsplash.com/photo-1546453667-8a8d2d07bc20?w=400&q=80"
              alt="Medicinal Plant"
              className="w-16 h-16 object-cover rounded-full"
            />
          </div>
          {loading ? (
            <div className="flex flex-col items-center justify-center space-y-2">
              <Loader2 className="h-8 w-8 text-green-600 dark:text-green-400 animate-spin" />
              <p className="text-green-600 dark:text-green-400">Loading message...</p>
            </div>
          ) : (
            <h1 className="text-3xl md:text-4xl font-bold text-green-800 dark:text-green-300 mb-4">
              {message}
            </h1>
          )}
        </div>

        {/* Section 1: Auspicious Hora Time Windows */}
        <Card className="mb-8 bg-card/90 shadow-lg border border-green-100 dark:border-green-900 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center flex-shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80"
                  alt="Sunrise"
                  className="w-12 h-12 object-cover rounded-full"
                />
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-3">
                  Harness the Power of Auspicious Hora
                </h2>
                <p className="text-green-700 dark:text-green-400 leading-relaxed">
                  Ancient wisdom teaches us that certain time windows each day
                  are more auspicious for healing and wellness. Our app
                  identifies these sacred hora periods when your body is most
                  receptive to medication, aligning your health routine with
                  natural rhythms for enhanced therapeutic benefits and
                  spiritual well-being.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Motivational Thought */}
        {!loading && thought && (
          <Card className="mb-8 bg-gradient-to-r from-green-100 dark:from-green-900 to-emerald-100 dark:to-emerald-900 shadow-lg border border-green-200 dark:border-green-800">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-200 dark:bg-green-800/50 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💭</span>
                </div>
                <h3 className="text-xl font-semibold text-green-800 dark:text-green-300 mb-3">
                  Today's Inspiration
                </h3>
                <blockquote className="text-lg text-green-700 dark:text-green-400 italic font-medium leading-relaxed">
                  &quot;{thought}&quot;
                </blockquote>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Section 3: App Benefits */}
        <Card className="mb-8 bg-card/90 shadow-lg border border-green-100 dark:border-green-900 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center mx-auto mb-4">
                <img
                  src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&q=80"
                  alt="Health Benefits"
                  className="w-12 h-12 object-cover rounded-full"
                />
              </div>
              <h2 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-4">
                Transform Your Health Journey
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">⏰</span>
                </div>
                <h4 className="font-semibold text-green-800 dark:text-green-300 mb-2">
                  Perfect Timing
                </h4>
                <p className="text-green-600 dark:text-green-400 text-sm">
                  Never miss your medication with intelligent reminders aligned
                  to auspicious time windows
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">📱</span>
                </div>
                <h4 className="font-semibold text-green-800 dark:text-green-300 mb-2">
                  Simple & Intuitive
                </h4>
                <p className="text-green-600 dark:text-green-400 text-sm">
                  Easy-to-use interface designed for all ages with large,
                  accessible controls
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">🌿</span>
                </div>
                <h4 className="font-semibold text-green-800 dark:text-green-300 mb-2">
                  Holistic Wellness
                </h4>
                <p className="text-green-600 dark:text-green-400 text-sm">
                  Combine modern medicine with ancient wisdom for comprehensive
                  health management
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Continue Button */}
        {!loading && (
          <div className="text-center">
            <Button
              onClick={handleContinue}
              className="bg-green-600 text-white hover:bg-green-700 transition-colors duration-300 shadow-lg px-8 py-3 text-lg font-semibold"
            >
              Continue to Dashboard
            </Button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-green-700 dark:text-green-400 text-sm">
          <p>© 2023 Medication Reminder App. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

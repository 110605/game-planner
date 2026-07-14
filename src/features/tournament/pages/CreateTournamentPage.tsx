import React, { useState } from 'react';
import './CreateTournamentPage.css';
import StepOneSport from '../components/StepOneSport';
import StepTwoDetails from '../components/StepTwoDetails';
import StepThreeTeams from '../components/StepThreeTeams';
import StepFourTeamNames from '../components/StepFourTeamNames';
import StepFiveFormat from '../components/StepFiveFormat';
import StepSixReview from '../components/StepSixReview';

interface Tournament {
  sport: string;
  tournamentName: string;
  organizerName: string;
  venue: string;
  startDate: string;
  teams: unknown[];
  format: string;
  overs: number;
}

const CreateTournamentPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [tournament, setTournament] = useState<Tournament>({
    sport: "Cricket",
    tournamentName: "",
    organizerName: "",
    venue: "",
    startDate: "",
    teams: [],
    format: "",
    overs: 20
  });

  return (
    <div className="create-tournament-page">
      <div className="create-tournament-card">
        {currentStep === 1 ? (
          <StepOneSport 
            tournament={tournament}
            setTournament={setTournament}
            onContinue={() => setCurrentStep(2)} 
          />
        ) : currentStep === 2 ? (
          <StepTwoDetails 
            tournament={tournament}
            setTournament={setTournament}
            onBack={() => setCurrentStep(1)}
            onContinue={() => setCurrentStep(3)}
          />
        ) : currentStep === 3 ? (
          <StepThreeTeams 
            tournament={tournament}
            setTournament={setTournament}
            onBack={() => setCurrentStep(2)}
            onContinue={() => setCurrentStep(4)}
          />
        ) : currentStep === 4 ? (
          <StepFourTeamNames 
            tournament={tournament}
            setTournament={setTournament}
            onBack={() => setCurrentStep(3)}
            onContinue={() => setCurrentStep(5)}
          />
        ) : currentStep === 5 ? (
          <StepFiveFormat 
            tournament={tournament}
            setTournament={setTournament}
            onBack={() => setCurrentStep(4)}
            onContinue={() => setCurrentStep(6)}
          />
        ) : (
          <StepSixReview 
            tournament={tournament}
            onBack={() => setCurrentStep(5)}
          />
        )}
      </div>
    </div>
  );
};

export default CreateTournamentPage;

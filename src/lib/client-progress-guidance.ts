export type ClientProgressGuidance = {
  title: string;
  explanation: string;
  nextStep: string;
  clientAction: string;
};

const guidance: Record<string, ClientProgressGuidance> = {
  nouvelle: {
    title: 'Demande bien reçue',
    explanation: 'Votre demande est enregistrée sur RepairNow. La plateforme doit maintenant organiser sa prise en charge par un professionnel partenaire.',
    nextStep: 'Attendez la mise à jour indiquant qu’un réparateur a été affecté. Vous pourrez ensuite suivre les échanges depuis votre espace client.',
    clientAction: 'Gardez à portée de main la référence de votre demande et surveillez les mises à jour de votre espace client.',
  },
  assigned: {
    title: 'Un partenaire a été affecté',
    explanation: 'Un réparateur partenaire a été associé à votre demande. Cela ne signifie pas encore qu’il a confirmé la prise en charge.',
    nextStep: 'Le partenaire doit confirmer s’il peut prendre en charge le dossier. Un devis ou une demande d’information peut ensuite vous être proposé.',
    clientAction: 'Consultez la messagerie de l’intervention si le partenaire vous contacte.',
  },
  accepted: {
    title: 'Prise en charge acceptée',
    explanation: 'Le partenaire a accepté la prise en charge de votre intervention.',
    nextStep: 'Les prochaines étapes peuvent comprendre un échange à distance, la collecte d’informations complémentaires ou la préparation d’un devis.',
    clientAction: 'Répondez aux demandes d’informations dans la messagerie et consultez les propositions de rendez-vous si elles sont disponibles.',
  },
  in_progress: {
    title: 'Intervention en cours',
    explanation: 'Le partenaire a indiqué que l’intervention avait commencé. Les opérations sont réalisées par le professionnel partenaire, à distance selon les modalités convenues.',
    nextStep: 'Le partenaire peut poursuivre le diagnostic, vous demander des précisions ou transmettre un devis avant toute étape qui le nécessite.',
    clientAction: 'Restez joignable dans la messagerie et ne réalisez aucune manipulation technique risquée qui ne vous aurait pas été explicitement expliquée.',
  },
  completed: {
    title: 'Intervention indiquée comme terminée',
    explanation: 'Le dossier est marqué comme terminé dans le suivi RepairNow. Ce statut reflète la dernière mise à jour enregistrée.',
    nextStep: 'Consultez les échanges et les informations de clôture. Si un point reste à clarifier, contactez le partenaire ou le support RepairNow.',
    clientAction: 'Vous pouvez laisser un avis si cette option est proposée dans votre espace client.',
  },
  declined: {
    title: 'Cette prise en charge a été refusée',
    explanation: 'Le partenaire associé a indiqué qu’il ne pouvait pas poursuivre cette intervention.',
    nextStep: 'La plateforme doit vérifier la suite possible pour votre demande. Une nouvelle affectation n’est pas garantie tant qu’elle n’apparaît pas dans votre suivi.',
    clientAction: 'Consultez les derniers échanges. Si aucune nouvelle information n’apparaît, contactez RepairNow en indiquant la référence de votre demande.',
  },
};

export function getClientProgressGuidance(status: string): ClientProgressGuidance {
  return guidance[status] ?? {
    title: 'Suivi de votre demande',
    explanation: 'Le statut actuel est affiché à partir des informations enregistrées sur votre dossier.',
    nextStep: 'Une nouvelle étape apparaîtra dans votre historique lorsque le dossier sera mis à jour.',
    clientAction: 'Consultez régulièrement votre espace client et vos échanges avec le partenaire.',
  };
}

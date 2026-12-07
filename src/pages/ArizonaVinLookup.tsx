import { StateVinPageTemplate } from '@/components/seo/StateVinPageTemplate';
import { COMPLETE_STATE_VIN_DATA } from '@/data/completeStateVinData';

const ArizonaVinLookup = () => {
  const data = COMPLETE_STATE_VIN_DATA.arizona;
  return (
    <StateVinPageTemplate
      {...data}
      content={{
        ...data.content,
        intro: 'Before buying a used vehicle in Arizona, enter its 17-character VIN to check available stolen-vehicle records. Compare the VIN on the dashboard, the driver-side door label, and the title before paying. If you only have a plate, use the Arizona license plate lookup.',
      }}
      faqs={[
        {
          question: 'Can I check an Arizona vehicle for theft reports with a VIN or plate?',
          answer: 'Use this lookup for a 17-character VIN or the Arizona license plate lookup if you have the plate. A no-match result means no theft report was found in the records searched. Verify the VIN and title before paying.',
        },
        ...data.faqs,
      ]}
    />
  );
};

export default ArizonaVinLookup;

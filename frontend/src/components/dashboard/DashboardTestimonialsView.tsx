import React from 'react';
import GoogleReviewsManager from './GoogleReviewsManager';

export const DashboardTestimonialsView: React.FC<{
  sessionToken?: string;
  onErrorBanner?: (msg: string) => void;
  onSuccessBanner?: (msg: string) => void;
}> = (props) => {
  const token = props.sessionToken || '';
  return (
    <GoogleReviewsManager
      sessionToken={token}
      onErrorBanner={props.onErrorBanner}
      onSuccessBanner={props.onSuccessBanner}
    />
  );
};

export default DashboardTestimonialsView;

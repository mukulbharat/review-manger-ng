// export const BASE_URL = 'https://c160692505de.ngrok-free.app/api/v1'; //for backend.
export const BASE_URL = 'http://localhost:8080/api/v1'; 
// export const BASE_URL = 'https://api.hajiri.services/api/v1'; 




// export const API_PATHS = {
//   LOGIN: `${API_BASE_URL}/login`,
//   DASHBOARD: `${API_BASE_URL}/dashboard`,
//   ADDBUSINESS: `${API_BASE_URL}/add-business`,
//   ALLBUSINESSES: `${API_BASE_URL}/business-listings`,
//   ADDCATEGORY: `${API_BASE_URL}/add-category`,
// };

export class Routes{
    public static DASHBOARD="/dashboard";
    public static ADD_BUSINESS="/add-business";
    public static BUSINESS_LISTING="/business-listing";
    public static ADD_CATEGORY="/add-category";
    public static ADD_SUB_CATEGORY="/add-sub-category"
    public static CAMPAIGN="/campaign";
    public static ALERTS_TAB="/alerts-tab";
    public static MESSAGES_TAB="/messages-tab";
    public static PAGE_SEARCH_RESULTS="/page-search-results";
    public static AUTH_LOGOUT="/auth-logout";
    public static PAGES_PROFILE="/pages-profile";
    public static ALL_NOTIFICATION_TAB="/all-notification-tab";
    public static AUTH_LOGIN="/auth-login";
    public static ALL_USERS_LISTING="/all-users";
    public static ALL_REVIEWS="/review-listing";
    public static ADD_AMENITIES="/add-amenities";
    public static ADD_TAGS="/add-tags";
    public static Reports="/reports";
    public static UNAUTHORIZED="/unauthorized";
    public static CAMPAIGN_DETAILS="/campaign-details";
    public static BUSINESS_PROFILE="/business/profile";
    public static BUSINESS_CAMPAIGN_DASHBOARD="/business-campaign-dashboard";
    public static BUSINESS_CAMPAIGN="/business-campaign";
    public static BUSINESS_CREATE_CAMPAIGN="/business-create-campaign";
    public static BUSINESS_REVIEW_LISTING="/business-review";
    public static BROADCAST_LIST="/broadcast-listing";
    public static BROADCAST_CREATE="/create-broadcast";
    public static BUSINESS_DASHBOARD="/business-dashboard";
    public static REWARDS="/rewards";
    public static COMPARE="/compare";
    public static SUBSCRIPTION="/subscription";
    public static BILLINGS="/billing";
}




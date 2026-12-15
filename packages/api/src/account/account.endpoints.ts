const root = "/api/v1/account/";
const queue = "/api/v1/admin/account-requests";
export const urls = {
  profile: root + "profile",
  phone: root + "phone",
  confirm: root + "phone/confirm",
  logout: root + "logout-all",
  submit: root + "requests",
  queue,
  resolve: (id: string) => queue + "/" + id,
};

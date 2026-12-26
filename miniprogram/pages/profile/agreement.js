const { safeNavigateBack } = require('../../utils/navigation');

Page({
  goBack() {
    safeNavigateBack('/pages/profile/index');
  }
});

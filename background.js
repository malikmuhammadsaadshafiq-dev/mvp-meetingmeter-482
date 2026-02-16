chrome.runtime.onInstalled.addListener(() => {
  console.log('MeetingMeter installed - Meeting cost tracking active');
});

chrome.action.onClicked.addListener((tab) => {
  console.log('MeetingMeter opened');
});
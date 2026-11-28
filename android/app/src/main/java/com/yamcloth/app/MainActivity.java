package com.yamcloth.app;

import android.accounts.AccountManager;
import android.app.Dialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private static final int REQ_CHOOSE_GOOGLE_ACCOUNT = 9001;
    private String pendingAccountCallbackName = null;

    private static String cleanMobileChromeUserAgent(String rawUa) {
        if (rawUa == null || rawUa.isEmpty()) {
            return rawUa;
        }
        return rawUa.replace("; wv)", ")").replace("Version/4.0 ", "");
    }

    private static boolean isExternalAppUrl(String url) {
        if (url == null || url.isEmpty()) {
            return false;
        }
        String lower = url.toLowerCase();
        if (!lower.startsWith("http://") && !lower.startsWith("https://") && !lower.equals("about:blank")) {
            return true;
        }
        return lower.contains("://wa.me/") ||
               lower.contains("://api.whatsapp.com/") ||
               lower.contains("://t.me/") ||
               lower.contains("://www.facebook.com/") ||
               lower.contains("://facebook.com/") ||
               lower.contains("://www.youtube.com/") ||
               lower.contains("://youtube.com/") ||
               lower.contains("://youtu.be/");
    }

    private void dispatchAccountPickerResult(final String callbackName, final String status, final String email) {
        if (callbackName == null || callbackName.isEmpty()) {
            return;
        }
        if (getBridge() == null || getBridge().getWebView() == null) {
            return;
        }
        final WebView webView = getBridge().getWebView();
        final String safeCallback = JSONObject.quote(callbackName);
        final String safeStatus = JSONObject.quote(status == null ? "unavailable" : status);
        final String safeEmail = JSONObject.quote(email == null ? "" : email);
        final String js = "window[" + safeCallback + "] && window[" + safeCallback + "]({ status: " + safeStatus + ", email: " + safeEmail + " });";
        webView.post(new Runnable() {
            @Override
            public void run() {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    private class YamAndroidAuthBridge {
        @JavascriptInterface
        public void pickGoogleAccount(final String callbackName) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    pendingAccountCallbackName = callbackName;
                    try {
                        Intent intent = AccountManager.newChooseAccountIntent(
                            null,
                            null,
                            new String[] { "com.google" },
                            null,
                            null,
                            null,
                            null
                        );
                        startActivityForResult(intent, REQ_CHOOSE_GOOGLE_ACCOUNT);
                    } catch (Throwable err) {
                        pendingAccountCallbackName = null;
                        dispatchAccountPickerResult(callbackName, "unavailable", "");
                    }
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_CHOOSE_GOOGLE_ACCOUNT) {
            String callback = pendingAccountCallbackName;
            pendingAccountCallbackName = null;
            if (resultCode == RESULT_OK && data != null) {
                String email = data.getStringExtra(AccountManager.KEY_ACCOUNT_NAME);
                if (email != null && !email.trim().isEmpty()) {
                    dispatchAccountPickerResult(callback, "selected", email.trim());
                } else {
                    dispatchAccountPickerResult(callback, "unavailable", "");
                }
            } else {
                dispatchAccountPickerResult(callback, "cancelled", "");
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onPause() {
        super.onPause();
        try {
            CookieManager.getInstance().flush();
        } catch (Throwable ignored) {}
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Apply dark navy status & navigation bar styling matching YAM FASHION
        getWindow().setStatusBarColor(Color.parseColor("#080D1A"));
        getWindow().setNavigationBarColor(Color.parseColor("#080D1A"));
        WindowInsetsControllerCompat insetsController =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        insetsController.setAppearanceLightStatusBars(false);
        insetsController.setAppearanceLightNavigationBars(false);

        // Configure WebView for Firebase Google Sign-In popups & native phone Google account picker
        if (getBridge() != null && getBridge().getWebView() != null) {
            final WebView webView = getBridge().getWebView();
            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
            settings.setJavaScriptCanOpenWindowsAutomatically(true);
            settings.setSupportMultipleWindows(true);
            String cleanedUa = cleanMobileChromeUserAgent(settings.getUserAgentString());
            if (cleanedUa != null) {
                settings.setUserAgentString(cleanedUa);
            }

            CookieManager cookieManager = CookieManager.getInstance();
            cookieManager.setAcceptCookie(true);
            cookieManager.setAcceptThirdPartyCookies(webView, true);

            webView.addJavascriptInterface(new YamAndroidAuthBridge(), "YamAndroidAuth");

            webView.setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
                @Override
                public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                    if (resultMsg == null || !(resultMsg.obj instanceof WebView.WebViewTransport)) {
                        return false;
                    }

                    final Dialog popupDialog = new Dialog(MainActivity.this, android.R.style.Theme_Black_NoTitleBar_Fullscreen);
                    LinearLayout root = new LinearLayout(MainActivity.this);
                    root.setOrientation(LinearLayout.VERTICAL);
                    root.setBackgroundColor(Color.parseColor("#080D1A"));

                    LinearLayout topBar = new LinearLayout(MainActivity.this);
                    topBar.setOrientation(LinearLayout.HORIZONTAL);
                    topBar.setBackgroundColor(Color.parseColor("#0F172A"));
                    float density = getResources().getDisplayMetrics().density;
                    int padH = (int) (16 * density);
                    int padV = (int) (10 * density);
                    topBar.setPadding(padH, padV, padH, padV);
                    topBar.setGravity(Gravity.CENTER_VERTICAL);

                    TextView titleView = new TextView(MainActivity.this);
                    titleView.setText("Google Sign-In");
                    titleView.setTextColor(Color.WHITE);
                    titleView.setTextSize(15f);
                    titleView.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));

                    Button closeBtn = new Button(MainActivity.this);
                    closeBtn.setText("Close");
                    closeBtn.setTextColor(Color.WHITE);
                    closeBtn.setBackgroundColor(Color.parseColor("#1E293B"));
                    closeBtn.setAllCaps(false);

                    topBar.addView(titleView);
                    topBar.addView(closeBtn);

                    final WebView popupWebView = new WebView(MainActivity.this);
                    popupWebView.setLayoutParams(new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        0,
                        1f
                    ));
                    WebSettings pSettings = popupWebView.getSettings();
                    pSettings.setJavaScriptEnabled(true);
                    pSettings.setDomStorageEnabled(true);
                    pSettings.setDatabaseEnabled(true);
                    pSettings.setJavaScriptCanOpenWindowsAutomatically(true);
                    pSettings.setSupportMultipleWindows(false);
                    String pCleanedUa = cleanMobileChromeUserAgent(pSettings.getUserAgentString());
                    if (pCleanedUa != null) {
                        pSettings.setUserAgentString(pCleanedUa);
                    }
                    CookieManager.getInstance().setAcceptCookie(true);
                    CookieManager.getInstance().setAcceptThirdPartyCookies(popupWebView, true);

                    final Runnable cleanupAndDismiss = new Runnable() {
                        boolean closed = false;

                        @Override
                        public void run() {
                            if (closed) return;
                            closed = true;
                            try {
                                CookieManager.getInstance().flush();
                            } catch (Throwable ignored) {}
                            try {
                                if (popupDialog.isShowing()) {
                                    popupDialog.dismiss();
                                }
                            } catch (Throwable ignored) {}
                            try {
                                popupWebView.stopLoading();
                                popupWebView.loadUrl("about:blank");
                                popupWebView.destroy();
                            } catch (Throwable ignored) {}
                        }
                    };

                    closeBtn.setOnClickListener(new View.OnClickListener() {
                        @Override
                        public void onClick(View v) {
                            cleanupAndDismiss.run();
                        }
                    });

                    popupDialog.setOnDismissListener(new DialogInterface.OnDismissListener() {
                        @Override
                        public void onDismiss(DialogInterface dialog) {
                            cleanupAndDismiss.run();
                        }
                    });

                    popupDialog.setOnKeyListener(new DialogInterface.OnKeyListener() {
                        @Override
                        public boolean onKey(DialogInterface dialog, int keyCode, KeyEvent event) {
                            if (keyCode == KeyEvent.KEYCODE_BACK && event.getAction() == KeyEvent.ACTION_UP) {
                                if (popupWebView.canGoBack()) {
                                    popupWebView.goBack();
                                } else {
                                    cleanupAndDismiss.run();
                                }
                                return true;
                            }
                            return false;
                        }
                    });

                    popupWebView.setWebViewClient(new WebViewClient() {
                        @Override
                        public boolean shouldOverrideUrlLoading(WebView wv, String url) {
                            if (isExternalAppUrl(url)) {
                                cleanupAndDismiss.run();
                                try {
                                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                                    startActivity(intent);
                                } catch (Throwable ignored) {}
                                return true;
                            }
                            return false;
                        }

                        @Override
                        public void onPageFinished(WebView view, String url) {
                            super.onPageFinished(view, url);
                            try {
                                CookieManager.getInstance().flush();
                            } catch (Throwable ignored) {}
                        }
                    });

                    popupWebView.setWebChromeClient(new WebChromeClient() {
                        @Override
                        public void onCloseWindow(WebView window) {
                            cleanupAndDismiss.run();
                        }
                    });

                    root.addView(topBar);
                    root.addView(popupWebView);
                    popupDialog.setContentView(root);
                    popupDialog.show();

                    WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                    transport.setWebView(popupWebView);
                    resultMsg.sendToTarget();
                    return true;
                }
            });
        }

        // Handle hardware back button cleanly within WebView history
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null && getBridge().getWebView().canGoBack()) {
                    getBridge().getWebView().goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });
    }
}

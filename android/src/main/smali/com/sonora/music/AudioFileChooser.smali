.class public Lcom/sonora/music/AudioFileChooser;
.super Landroid/webkit/WebChromeClient;

.field private final activity:Lcom/sonora/music/MainActivity;

.method public constructor <init>(Lcom/sonora/music/MainActivity;)V
    .locals 0

    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V
    iput-object p1, p0, Lcom/sonora/music/AudioFileChooser;->activity:Lcom/sonora/music/MainActivity;
    return-void
.end method

.method public onShowFileChooser(Landroid/webkit/WebView;Landroid/webkit/ValueCallback;Landroid/webkit/WebChromeClient$FileChooserParams;)Z
    .locals 1

    iget-object v0, p0, Lcom/sonora/music/AudioFileChooser;->activity:Lcom/sonora/music/MainActivity;
    invoke-virtual {v0, p2}, Lcom/sonora/music/MainActivity;->launchAudioPicker(Landroid/webkit/ValueCallback;)V
    const/4 v0, 0x1
    return v0
.end method

#!/usr/bin/env python3
"""Finitions du projet Android créé par Capacitor.
À lancer depuis la racine du dépôt, après « npx cap add android » et « npx cap sync android »
(les workflows « APK Android » et « AAB Play Store » le font).

- écran de démarrage : fond sombre et icône du jeu, au lieu du logo Capacitor
- fond de fenêtre sombre (derrière la barre d'état sur les vieux téléphones)
- autorisation de vibrer : sans elle, les vibrations du jeu ne font rien dans l'appli
- taille du texte : le jeu a son propre réglage ; la taille de police du système ne déforme plus l'interface
- orientation : portrait sur téléphone (le paysage y est trop serré) ; sur tablette, pliable ouvert ou Chromebook,
  l'écran tourne librement (le jeu a une mise en page pour les grands écrans)
"""
import glob, json, os, shutil

A = 'android/app/src/main'
FOND = '#0d0806'   # la couleur des bords de l'écran de démarrage du jeu (#splash)
assert os.path.isdir(A), 'Projet Android introuvable : lancer après « npx cap add android ».'

# 1) écran de démarrage
for f in glob.glob(A + '/res/drawable*/splash.png'):
    os.remove(f)
os.makedirs(A + '/res/drawable', exist_ok=True)
os.makedirs(A + '/res/drawable-xxxhdpi', exist_ok=True)
shutil.copy('resources/android/splash_icon.png', A + '/res/drawable-xxxhdpi/splash_icon.png')
with open(A + '/res/drawable/splash.xml', 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/odette_fond" />
    <item android:width="128dp" android:height="128dp" android:gravity="center" android:drawable="@drawable/splash_icon" />
</layer-list>
''')
with open(A + '/res/values/odette.xml', 'w') as f:
    f.write(f'''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="odette_fond">{FOND}</color>
</resources>
''')
p = A + '/res/values/styles.xml'
s = open(p).read()
k = '<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">'
assert s.count(k) == 1, 'styles.xml : thème de démarrage introuvable'
s = s.replace(k, k + '\n        <item name="windowSplashScreenBackground">@color/odette_fond</item>')
k = '<style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">'
assert s.count(k) == 1, 'styles.xml : thème principal introuvable'
s = s.replace(k, k + '\n        <item name="android:windowBackground">@color/odette_fond</item>')
open(p, 'w').write(s)

# 2) vibrations
p = A + '/AndroidManifest.xml'
s = open(p).read()
if 'android.permission.VIBRATE' not in s:
    k = '<uses-permission android:name="android.permission.INTERNET" />'
    assert s.count(k) == 1, 'AndroidManifest.xml : permission INTERNET introuvable'
    s = s.replace(k, k + '\n    <uses-permission android:name="android.permission.VIBRATE" />')
    open(p, 'w').write(s)

# 2 bis) rappels : l'icône blanche de la barre de notifications, et pas d'alarmes exactes (des rappels à l'heure près suffisent)
shutil.copy('resources/android/ic_stat_odette.png', A + '/res/drawable-xxxhdpi/ic_stat_odette.png')
s = open(p).read()
if 'xmlns:tools=' not in s:
    s = s.replace('<manifest xmlns:android="http://schemas.android.com/apk/res/android"', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"', 1)
    assert 'xmlns:tools=' in s, 'AndroidManifest.xml : balise manifest introuvable'
if 'SCHEDULE_EXACT_ALARM' not in s:
    k = '<uses-permission android:name="android.permission.INTERNET" />'
    s = s.replace(k, k + '\n    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />')
open(p, 'w').write(s)

# 2 ter) sauvegarde Google d'Android : la partie (copiée dans les préférences natives) suit le joueur sur un nouveau téléphone
s = open(p).read()
if 'android:allowBackup="false"' in s:
    s = s.replace('android:allowBackup="false"', 'android:allowBackup="true"')
elif 'android:allowBackup=' not in s:
    s = s.replace('<application', '<application\n        android:allowBackup="true"', 1)
assert 'android:allowBackup="true"' in s, 'AndroidManifest.xml : allowBackup introuvable'
open(p, 'w').write(s)

# 3) taille du texte et orientation
app_id = json.load(open('capacitor.config.json'))['appId']
m = A + '/java/' + app_id.replace('.', '/') + '/MainActivity.java'
assert os.path.isfile(m), 'MainActivity.java introuvable : ' + m
with open(m, 'w') as f:
    f.write(f'''package {app_id};

import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {{
    @Override
    protected void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);
        orientation(getResources().getConfiguration());
        // Le jeu a son propre réglage de taille du texte : la police du système ne déforme pas l'interface.
        try {{
            getBridge().getWebView().getSettings().setTextZoom(100);
        }} catch (Exception e) {{
            // sans gravité : on garde le réglage du téléphone
        }}
    }}

    @Override
    public void onConfigurationChanged(Configuration newConfig) {{
        super.onConfigurationChanged(newConfig);
        orientation(newConfig);   // un pliable qu'on ouvre ou qu'on referme
    }}

    // Téléphone : portrait, le paysage y est trop serré. Tablette, pliable ouvert, Chromebook : l'écran tourne librement.
    private void orientation(Configuration c) {{
        int o = c.smallestScreenWidthDp < 600 ? ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        try {{
            if (getRequestedOrientation() != o) setRequestedOrientation(o);
        }} catch (Exception e) {{
            // sans gravité : l'orientation reste celle du système
        }}
    }}
}}
''')

print('Finitions Android : écran de démarrage, fond sombre, vibrations, icône des rappels, taille du texte, orientation.')

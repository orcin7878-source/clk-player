## CLK Player v0.5.4 – "ses var, görüntü donuk" sorununa karşı

- **Normal kanallar** yalnız cihazın kendi görüntü çözücüsüyle açılır; RAW kanalları için eklenen FFmpeg görüntü çözücüsü artık sadece gerektiğinde devreye girer.
- **Afişler** görüntü belleğini kullanmaz ve yayın açılırken bellekten boşaltılır; çözücüye yer kalır.
- **Görüntü bekçisi (v0.5.3):** Ses sürerken görüntü durursa başka çözme yoluna geçer ve işe yarayanı hatırlar.
- **Sesi bozuk yayınlar** (ör. TRT 2 UHD) sessiz de olsa açılır.
- **Oynatıcı ayarları > Görüntü:** "Yazılım çözücü" ve "Uyumlu ekran" seçenekleri.

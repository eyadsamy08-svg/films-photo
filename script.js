    const files = window.galleryFiles;
    if (!Array.isArray(files)) {
      throw new Error('لم يتم تحميل بيانات الصور من index.html.');
    }

    const gallery = document.getElementById('gallery');
    const search = document.getElementById('search');
    const count = document.getElementById('count');
    const status = document.getElementById('status');

    function downloadImage(file) {
      try {
        const binary = atob(file.data);
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index++) {
          bytes[index] = binary.charCodeAt(index);
        }
        const objectUrl = URL.createObjectURL(new Blob([bytes], { type: file.mime }));
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = file.name;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
        status.textContent = 'بدأ تنزيل ' + file.name;
      } catch (error) {
        status.textContent = 'تعذر التنزيل: ' + error.message;
      }
    }

    function render() {
      const term = search.value.trim().toLocaleLowerCase();
      const visibleFiles = files.filter(file =>
        file.name.toLocaleLowerCase().includes(term)
      );
      gallery.replaceChildren();
      count.textContent = visibleFiles.length + ' من ' + files.length + ' صورة';

      if (!visibleFiles.length) {
        const empty = document.createElement('p');
        empty.className = 'empty';
        empty.textContent = 'مفيش صور مطابقة للبحث.';
        gallery.append(empty);
        return;
      }

      visibleFiles.forEach(file => {
        const filename = file.name;
        const card = document.createElement('article');
        card.className = 'card';

        const image = document.createElement('img');
        image.src = `data:${file.mime};base64,${file.data}`;
        image.alt = filename.replace(/\.[^.]+$/, '');
        image.loading = 'lazy';
        image.decoding = 'async';

        const footer = document.createElement('div');
        footer.className = 'card-footer';
        const title = document.createElement('strong');
        title.textContent = filename.replace(/\.[^.]+$/, '');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'تحميل';
        button.setAttribute('aria-label', 'تحميل ' + title.textContent);
        image.addEventListener('error', () => {
          status.textContent = 'تعذر فتح الصورة: ' + filename;
        }, { once: true });
        button.addEventListener('click', () => downloadImage(file));

        footer.append(title, button);
        card.append(image, footer);
        gallery.append(card);
      });
    }

    search.addEventListener('input', render);
    render();
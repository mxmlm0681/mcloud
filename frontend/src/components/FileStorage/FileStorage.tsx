import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API_BASE_URL from "../../config";
import "./FileStorage.css";

interface FileItem {
  id_file: number;
  original_name: string;
  comment: string;
  size: number;
  upload_date: string;
  last_download_date: string;
}

export const FileStorage: React.FC = () => {
  const { id_user } = useParams<{ id_user: string }>(); // Получаем ID пользователя из URL
  const [files, setFiles] = useState<FileItem[]>([]); // Состояние для хранения списка файлов
  const [error, setError] = useState<string>(""); // Cостояние для хранения сообщения об ошибках
  const [selectedFile, setSelectedFile] = useState<File | null>(null); // Состояние для хранения выбранного файла для загрузки
  const [comment, setComment] = useState<string>(""); // Состояние для хранения комментария к загружаемому файлу
  const [isLoading, setIsLoading] = useState<boolean>(false); // Состояние для отслеживания состояния загрузки
  const auth_token = localStorage.getItem("token");

  /**
   * Хук, который загружает файлы из API при монтировании компонента.
   */
  useEffect(() => {
    const fetchFiles = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/storage/${id_user}`, {
          headers: {
            Authorization: `Token ${auth_token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Не удалось загрузить файлы");
        }
        const data = await response.json();
        setFiles(data);
      } catch (err: unknown) {
        console.error(err);
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Произошла ошибка при загрузке файлов");
        }
      } finally {
        setIsLoading(false);
        setTimeout(() => {
          setError("");
        }, 3000);
      }
    };
    fetchFiles();
  }, [auth_token, id_user]);

  /**
   * Обработчик загрузки файла. Загружает выбранный файл и комментарий на сервер.
   
   * @param {React.FormEvent<HTMLFormElement>} e - Событие отправки формы.
   * @returns {Promise<void>} - Возвращает промис, который разрешается после завершения операции.
   */
  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Если файл не выбран, прерываем выполнение функции
    if (!selectedFile) return;

    // Создаем новый объект FormData и добавляем в него выбранный файл и комментарий
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("comment", comment);

    setIsLoading(true); // Устанавливаем состояние загрузки в true
    try {
      const response = await fetch(`${API_BASE_URL}/api/storage/${id_user}/`, {
        method: "POST",
        headers: {
          Authorization: `Token ${auth_token}`,
        },
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Не удалось загрузить файл");
      }
      const newFiles = await response.json(); // Получаем новый список файлов после загрузки
      setFiles(newFiles);
      setComment("");
      setSelectedFile(null);
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Произошла ошибка при загрузке файла");
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setError("");
      }, 3000);
    }
  };

  /**
   * Обработчик удаления файла. Удаляет файл с указанным идентификатором.
   * @param {number} id_file - Идентификатор файла, который нужно удалить.
   * @returns {Promise<void>} - Возвращает промис, который разрешается после завершения операции.
   */
  const handleDelete = async (id_file: number) => {
    setIsLoading(true); // Устанавливаем состояние загрузки в true
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/storage/${id_user}/${id_file}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${auth_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Не удалось удалить файл");
      }

      // Обновляем состояние файлов, исключая удаляемый файл
      const newFiles = files.filter((file) => file.id_file !== id_file);

      setFiles(newFiles);
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Произошла ошибка при удалении файла");
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setError("");
      }, 3000);
    }
  };

  /**
   * Обработчик переименования файла. Переименовывает файл с указанным идентификатором.
   * @param {number} id_file - Идентификатор файла, который необходимо переименовать.
   * @param {string} newName - Новое имя для файла.
   * @returns {Promise<void>} - Возвращает промис, который разрешается после завершения операции.
   */
  const handleRename = async (id_file: number, newName: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/storage/${id_user}/${id_file}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${auth_token}`,
          },
          body: JSON.stringify({ name: newName }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json(); // Получаем данные об ошибке
        if (response.status === 400 && errorData) {
          throw new Error(JSON.stringify(errorData)); // Генерируем ошибку с сообщением из ответа
        } else {
          throw new Error("Не удалось переименовать файл");
        }
      }

      const updatedFile = await response.json(); // Получаем обновленные данные файла

      // Обновляем состояние файлов, заменяя старое имя на новое для конкретного файла
      setFiles(
        files.map((file) => (file.id_file === id_file ? updatedFile : file))
      );
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Произошла ошибка при переименовании файла");
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setError("");
      }, 3000);
    }
  };

  /**
   * Обработчик скачивания файла. Загружает файл с указанным идентификатором.
   * @param {number} id_file - Идентификатор файла, который необходимо скачать.
   * @returns {Promise<void>} - Возвращает промис, который разрешается после завершения операции.
   */
  const handleDownload = async (id_file: number) => {
    setIsLoading(true);
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/storage/download/${id_file}/`,
        {
          method: "GET",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Ошибка при скачивании файла");
      }

      const update_last_download_date = response.headers.get(
        "X-Last-Download-Date"
      ); // Получаем дату последнего скачивания из заголовка ответа

      setFiles(
        files.map((file) =>
          file.id_file === id_file
            ? {
                ...file,
                last_download_date:
                  update_last_download_date ?? file.last_download_date,
              } // Обновляем поле last_download_date
            : file
        )
      );

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      // Проверяем, есть ли имя файла, если нет, используем значение по умолчанию
      const filename = response.headers.get("X-Filename");
      a.download = filename ? decodeURIComponent(filename) : `file_${id_file}`;

      // Удаляем элемент 'a' после нажатия
      document.body.appendChild(a);
      a.click();
      a.remove();

      // Очищаем объект URL после скачивания
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError("Произошла ошибка при скачивании файла");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Копирует текст в буфер обмена, используя временный элемент textarea.
   * @param {string} text - Текст, который нужно скопировать.
   * @returns {void} - Не возвращает никаких значений.
   */
  const fallbackCopyTextToClipboard = (text: string): void => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
  };

  /**
   * Обработчик генерации и копирования ссылки для скачивания файла.
   * @param {number} id_file - Идентификатор файла, для которого нужно
   *                            сгенерировать ссылку.
   * @returns {Promise<void>} - Возвращает промис, который разрешается после завершения операции.
   */
  const handleCopyLink = async (id_file: number) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/storage/link/${id_user}/${id_file}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${auth_token}`, // аутентификация через токен
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        try {
          await navigator.clipboard.writeText(data.link);
          alert(`Ссылка ${data.link} скопирована в буфер обмена!`);
        } catch {
          // Если копирование через Clipboard API не удалось, используем fallback
          fallbackCopyTextToClipboard(data.link);
          alert("Ссылка скопирована в буфер обмена через fallback!");
        }
      } else {
        alert(data.detail || "Ошибка при копировании ссылки");
      }
    } catch (error) {
      console.error("Error:", error);
      alert(`Ошибка сети ${error}`);
    }
  };

  return (
    <div className="wrap">
      <h2>Файлы</h2>
      {isLoading && <div>Загрузка...</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      <form className="form-storage" onSubmit={handleUpload}>
        <input
          className="input-storage"
          type="file"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
        />
        <textarea
          className="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Комментарий для файла"
          required
        />
        <button type="submit">Загрузить</button>
      </form>
      {files.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Имя файла</th>
              <th>Комментарий</th>
              <th>Размер (байт)</th>
              <th>Дата загрузки</th>
              <th>Дата последнего скачивания</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id_file}>
                <td>{file.original_name}</td>
                <td>{file.comment}</td>
                <td>{file.size}</td>
                <td>{new Date(file.upload_date).toLocaleString()}</td>
                <td>
                  {file.last_download_date
                    ? new Date(file.last_download_date).toLocaleString()
                    : "Нет данных"}
                </td>
                <td>
                  <button onClick={() => handleDelete(file.id_file)}>
                    удалить
                  </button>
                  <button
                    onClick={() => {
                      const newName = prompt("Введите новое имя файла:");
                      if (newName?.trim()) {
                        handleRename(file.id_file, newName);
                      } else {
                        alert("Имя файла не может быть пустым.");
                      }
                    }}
                  >
                    переименовать
                  </button>
                  <button onClick={() => handleDownload(file.id_file)}>
                    скачать
                  </button>
                  <button onClick={() => handleCopyLink(file.id_file)}>
                    копировать ссылку
                  </button>
                  <a
                    href={`${API_BASE_URL}/api/storage/view/${id_user}/${file.id_file}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text_color"
                  >
                    посмотреть?
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Нет загруженных файлов.</p>
      )}
    </div>
  );
};

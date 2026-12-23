import http.server
import webbrowser


class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = False  # иначе Windows пускает второй сервер на тот же порт


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


URL = "http://localhost:8080/"
try:
    server = Server(("127.0.0.1", 8080), NoCache)
except OSError:  # порт занят: сайт, скорее всего, уже запущен
    webbrowser.open(URL)
else:
    webbrowser.open(URL)  # открываем, когда сервер уже готов отвечать
    server.serve_forever()

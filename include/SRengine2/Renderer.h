#ifndef SRENGINE2_RENDERER_H
#define SRENGINE2_RENDERER_H

namespace SRengine2 {

class Renderer {
public:
    Renderer();
    ~Renderer();

    bool initialize();
    void shutdown();
    void render();

    void clear();
    void present();

private:
    bool initialized;
};

} // namespace SRengine2

#endif // SRENGINE2_RENDERER_H

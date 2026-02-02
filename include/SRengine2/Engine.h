#ifndef SRENGINE2_ENGINE_H
#define SRENGINE2_ENGINE_H

#include <string>

namespace SRengine2 {

class Engine {
public:
    Engine();
    ~Engine();

    bool initialize();
    void shutdown();
    void run();

    bool isRunning() const;
    void stop();

private:
    bool running;
    std::string name;
};

} // namespace SRengine2

#endif // SRENGINE2_ENGINE_H

import java.io.InputStream;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.jar.JarFile;
import java.util.jar.JarInputStream;

/** Verifies every payload digest and leaf certificate, not just ZIP signature presence. */
class VerifyBundle {
  public static void main(String[] args) throws Exception {
    if (args.length != 2) throw new IllegalArgumentException("Bundle path and expected SHA256 certificate required");
    String expected = args[1].replace(":", "").toUpperCase();
    int count = 0;
    try (JarFile jar = new JarFile(args[0], true)) {
      var entries = jar.entries();
      while(entries.hasMoreElements()) {
        var entry = entries.nextElement();
        if(entry.isDirectory() || entry.getName().startsWith("META-INF/")) continue;
        try(InputStream stream = jar.getInputStream(entry)) { stream.transferTo(java.io.OutputStream.nullOutputStream()); }
        var signers = entry.getCodeSigners();
        if(signers == null || signers.length != 1) throw new SecurityException("Missing/unexpected signer: " + entry.getName());
        var certificate = signers[0].getSignerCertPath().getCertificates().get(0);
        String actual = HexFormat.of().withUpperCase().formatHex(MessageDigest.getInstance("SHA-256").digest(certificate.getEncoded()));
        if(!actual.equals(expected)) throw new SecurityException("Unexpected certificate: " + entry.getName());
        count++;
      }
    }
    try (JarInputStream stream = new JarInputStream(java.nio.file.Files.newInputStream(Path.of(args[0])), true)) {
      if(stream.getManifest() == null) throw new SecurityException("Manifest is not available to streaming verifier");
      java.util.jar.JarEntry entry;
      while((entry = stream.getNextJarEntry()) != null) {
        stream.transferTo(java.io.OutputStream.nullOutputStream());
        if(!entry.isDirectory() && !entry.getName().startsWith("META-INF/") && entry.getCodeSigners() == null)
          throw new SecurityException("Unsigned streaming entry: " + entry.getName());
      }
    }
    if(count == 0) throw new SecurityException("Empty bundle");
    System.out.println("Verified " + count + " payload entries in JarFile and JarInputStream; ORBIA upload certificate matches.");
  }
}
